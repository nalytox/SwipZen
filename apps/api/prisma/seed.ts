import { prisma } from '../src/lib/prisma'
import { seedDemo } from './seed/demo'

try {
  await seedDemo()
} finally {
  await prisma.$disconnect()
}
