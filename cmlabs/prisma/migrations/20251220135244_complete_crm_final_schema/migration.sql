/*
  Warnings:

  - You are about to drop the column `contactEmail` on the `leads` table. All the data in the column will be lost.
  - You are about to drop the column `contactName` on the `leads` table. All the data in the column will be lost.
  - You are about to drop the column `contactPhone` on the `leads` table. All the data in the column will be lost.
  - You are about to drop the column `deadline` on the `leads` table. All the data in the column will be lost.
  - You are about to drop the column `source` on the `leads` table. All the data in the column will be lost.
  - You are about to drop the column `value` on the `leads` table. All the data in the column will be lost.
  - You are about to drop the column `department` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `jobTitle` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `joinedAt` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `name` on the `users` table. All the data in the column will be lost.
  - Added the required column `dealValue` to the `leads` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fullname` to the `users` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "public"."leads" DROP COLUMN "contactEmail",
DROP COLUMN "contactName",
DROP COLUMN "contactPhone",
DROP COLUMN "deadline",
DROP COLUMN "source",
DROP COLUMN "value",
ADD COLUMN     "contactPerson" TEXT,
ADD COLUMN     "dealValue" DECIMAL(15,2) NOT NULL,
ADD COLUMN     "dueDate" TIMESTAMP(3),
ADD COLUMN     "personEmail" TEXT,
ADD COLUMN     "personName" TEXT,
ADD COLUMN     "personPhone" TEXT,
ADD COLUMN     "sourceChannel" TEXT,
ADD COLUMN     "sourceChannelId" TEXT,
ADD COLUMN     "sourceOrigin" TEXT;

-- AlterTable
ALTER TABLE "public"."users" DROP COLUMN "department",
DROP COLUMN "jobTitle",
DROP COLUMN "joinedAt",
DROP COLUMN "name",
ADD COLUMN     "departement" TEXT,
ADD COLUMN     "fullname" TEXT NOT NULL,
ADD COLUMN     "joinedDate" TIMESTAMP(3) DEFAULT CURRENT_TIMESTAMP;
