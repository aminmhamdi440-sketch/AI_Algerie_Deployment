import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const registerSchema = z.object({
    email: z.string().email("Invalid email format"),
    password: z.string().min(8, "Password must be at least 8 characters")
});

const SECRET_KEY = process.env.JWT_SECRET || 'fallback_secret';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password } = registerSchema.parse(body);

        const existingUser = await prisma.user.findUnique({ where: { email } });
        if (existingUser) {
            return NextResponse.json({ error: "Email already registered" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const user = await prisma.user.create({
            data: {
                email,
                password_hash: hashedPassword,
                subscriptionTier: "free",
                apiLimitRemaining: 3000
            }
        });

        const token = jwt.sign({ userId: user.id }, SECRET_KEY, { expiresIn: "7d" });

        return NextResponse.json({
            token,
            user: {
                id: user.id,
                email: user.email,
                xp: user.xp,
                level: user.level,
                subscriptionTier: user.subscriptionTier
            }
        }, { status: 201 });
    } catch (e: any) {
        if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors }, { status: 400 });
        console.error("Registration error:", e);
        return NextResponse.json({ error: "Registration failed" }, { status: 500 });
    }
}
