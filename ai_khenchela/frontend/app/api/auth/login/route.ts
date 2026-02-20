import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string()
});

const SECRET_KEY = process.env.JWT_SECRET || 'fallback_secret';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { email, password } = loginSchema.parse(body);

        const user = await prisma.user.findUnique({ where: { email } });

        if (user && user.password_hash && await bcrypt.compare(password, user.password_hash)) {
            await prisma.user.update({
                where: { id: user.id },
                data: {
                    lastLogin: new Date(),
                    loginCount: { increment: 1 }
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
            });
        } else {
            return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
        }
    } catch (e: any) {
        if (e instanceof z.ZodError) return NextResponse.json({ error: e.errors }, { status: 400 });
        console.error("Login error:", e);
        return NextResponse.json({ error: "Login failed" }, { status: 500 });
    }
}
