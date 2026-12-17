import prisma from '../src/lib/prisma.js';
import bcrypt from 'bcrypt';

async function main() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The development seed is disabled in production.');
  }

  const email = 'admin@goaltracker.local';
  const password = 'admin123';
  const name = 'note de test';
  const text = 'Ceci est une note de test pour vérifier le bon fonctionnement de l\'application.';

  let user = await prisma.user.findUnique({
    where: { email }
  });

  if (!user) {
    user = await prisma.user.create({
      data: {
        email,
        password: await bcrypt.hash(password, 10),
      },
    });
    console.log('✅ Utilisateur par défaut créé');
  } else {
    console.log('ℹ️ L’utilisateur par défaut existe déjà');
  }

  const existingNote = await prisma.note.findFirst({
    where: { name, userId: user.id },
  });

  if (!existingNote) {
    await prisma.note.create({
      data: {
        name,
        text,
        userId: user.id,
      },
    });

    console.log('✅ Note par défaut créée');
  } else {
    console.log('ℹ️ La note par défaut existe déjà');
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });