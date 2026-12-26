-- CreateEnum
CREATE TYPE "ImageShape" AS ENUM ('WIDE', 'SQUARE');

-- AlterEnum
ALTER TYPE "FileKind" ADD VALUE 'COMPANY_IMAGE';

-- AlterTable
ALTER TABLE "candidate_profiles" ADD COLUMN     "comuna_code" CHAR(5);

-- AlterTable
ALTER TABLE "employer_profiles" ADD COLUMN     "image_file_id" UUID,
ADD COLUMN     "image_shape" "ImageShape";

-- AlterTable
ALTER TABLE "job_offers" ADD COLUMN     "comuna_code" CHAR(5),
ADD COLUMN     "education_level" TEXT,
ADD COLUMN     "experience_level" TEXT,
ADD COLUMN     "is_inclusive" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "language" TEXT,
ADD COLUMN     "work_schedule" TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "employer_profiles_image_file_id_key" ON "employer_profiles"("image_file_id");

-- AddForeignKey
ALTER TABLE "employer_profiles" ADD CONSTRAINT "employer_profiles_image_file_id_fkey" FOREIGN KEY ("image_file_id") REFERENCES "files"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- D-028: la imagen de la empresa y su forma vienen las dos o ninguna (CHECK, no expresable en Prisma).
ALTER TABLE "employer_profiles" ADD CONSTRAINT "employer_profiles_image_pair" CHECK (("image_file_id" IS NULL) = ("image_shape" IS NULL));
