import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { uniqueSlug, writeAuditLog, sanitizeText } from "@/lib/permissions";

const registerSchema = z.object({
  email: z.string().email().max(200),
  password: z.string().min(6).max(200),
  name: z.string().min(2).max(120),
  role: z.enum(["STUDENT", "ORGANIZATION"]),
  age: z.number().min(13).max(120).optional(),
  zipCode: z.string().max(10).optional(),
  orgName: z.string().min(2).max(200).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 400 });
    }

    // Never allow client to register as ADMIN
    if ((body as any).role === "ADMIN") {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    if (data.role === "STUDENT") {
      const user = await prisma.user.create({
        data: {
          email: data.email.toLowerCase(),
          passwordHash,
          name: sanitizeText(data.name, 120),
          role: "STUDENT",
          studentProfile: {
            create: {
              age: data.age || 18,
              zipCode: data.zipCode || "",
              travelDistance: 15,
              interests: "[]",
              skills: "[]",
              preferredCategories: "[]",
              availableDays: "[]",
              availableTimes: "{}",
            },
          },
        },
      });
      return NextResponse.json({ id: user.id, email: user.email, name: user.name, role: user.role });
    }

    // Organization registration — starts PENDING
    const orgName = sanitizeText(data.orgName || data.name, 200);
    const slug = await uniqueSlug(orgName);

    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash,
        name: sanitizeText(data.name, 120),
        role: "ORGANIZATION",
        organization: {
          create: {
            name: orgName,
            slug,
            email: data.email.toLowerCase(),
            zipCode: data.zipCode || "",
            verificationStatus: "PENDING",
          },
        },
      },
      include: { organization: true },
    });

    const org = user.organization!;

    await prisma.organizationMember.create({
      data: {
        organizationId: org.id,
        userId: user.id,
        role: "OWNER",
      },
    });

    await prisma.organizationVerification.create({
      data: {
        organizationId: org.id,
        status: "PENDING",
        officialEmail: data.email.toLowerCase(),
      },
    });

    await writeAuditLog({
      actorId: user.id,
      action: "ORGANIZATION_REGISTERED",
      targetType: "ORGANIZATION",
      targetId: org.id,
      metadata: { name: orgName, slug },
    });

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      organizationId: org.id,
      verificationStatus: "PENDING",
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: error.errors[0].message }, { status: 400 });
    }
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
