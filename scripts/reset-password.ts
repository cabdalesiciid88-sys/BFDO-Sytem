/**
 * Emergency password reset for when nobody who can sign in is available to
 * use the admin "Reset password" form (e.g. the only administrator forgot
 * their password and email sending isn't set up yet).
 * Run with: npm run reset-password
 *
 * Reads RESET_PASSWORD_EMAIL / RESET_PASSWORD_NEW from .env, so the new
 * password is never typed on the command line or shown in output. Delete
 * both lines from .env afterwards. Signs the account out everywhere and
 * writes an audit log entry, same as the admin reset form.
 */
import "dotenv/config";
import { prisma } from "../lib/db/client";
import { hashPassword, PASSWORD_MIN_LENGTH } from "../lib/auth/password";

async function main() {
  const email = process.env.RESET_PASSWORD_EMAIL?.trim().toLowerCase();
  const password = process.env.RESET_PASSWORD_NEW;

  if (!email || !password) {
    console.error("Add RESET_PASSWORD_EMAIL and RESET_PASSWORD_NEW to .env, then run this again.");
    process.exitCode = 1;
    return;
  }
  if (password.length < PASSWORD_MIN_LENGTH) {
    console.error(`RESET_PASSWORD_NEW must be at least ${PASSWORD_MIN_LENGTH} characters. Nothing was changed.`);
    process.exitCode = 1;
    return;
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    console.error(`No account uses ${email}. Nothing was changed.`);
    process.exitCode = 1;
    return;
  }

  const passwordHash = await hashPassword(password);
  await prisma.$transaction(async (tx) => {
    await tx.user.update({ where: { id: user.id }, data: { passwordHash } });
    await tx.session.deleteMany({ where: { userId: user.id } });
    await tx.auditLog.create({
      data: {
        actorId: null,
        action: "user.password_reset_cli",
        targetType: "User",
        targetId: user.id,
        metadata: { via: "scripts/reset-password.ts" },
      },
    });
  });

  console.log(`Password updated for ${user.email} (${user.bfdoId}). They were signed out everywhere.`);
  console.log("Now delete the RESET_PASSWORD_EMAIL and RESET_PASSWORD_NEW lines from .env.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
