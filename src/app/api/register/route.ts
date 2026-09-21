import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { z } from "zod";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  name: z.string().min(2),
  role: z.enum(["STUDENT", "ORGANIZATION"]),
  // Student fields
  age: z.number().min(13).max(120).optional(),
  zipCode: z.string().optional(),
  // Org fields
  orgName: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const data = registerSchema.parse(body);

    const existing = await prisma.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });
    if (existing) {
      return NextResponse.json(
        { error: "Email already registered" },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(data.password, 12);

    const user = await prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash,
        name: data.name,
        role: data.role,
        ...(data.role === "STUDENT"
          ? {
              studentProfile: {
                create: {
                  age: data.age || 16,
                  zipCode: data.zipCode || "",
                  travelDistance: 15,
                  interests: "[]",
                  skills: "[]",
                  preferredCategories: "[]",
                  availableDays: "[]",
                  availableTimes: "{}",
                },
              },
            }
          : {
              organization: {
                create: {
                  name: data.orgName || data.name,
                  email: data.email,
                  zipCode: data.zipCode || "",
                },
              },
            }),
      },
      include: {
        studentProfile: true,
        organization: true,
      },
    });

    return NextResponse.json({
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: error.errors[0].message },
        { status: 400 }
      );
    }
    console.error("Register error:", error);
    return NextResponse.json(
      { error: "Registration failed" },
      { status: 500 }
    );
  }
}
