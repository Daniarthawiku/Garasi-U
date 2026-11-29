-- AlterTable
ALTER TABLE "users" DROP COLUMN IF EXISTS "primaryVehicle",
DROP COLUMN IF EXISTS "passwordSalt";
