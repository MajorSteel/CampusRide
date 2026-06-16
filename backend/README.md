# Real-Time Campus Mobility - Backend Database setup

This document outlines the Phase 2 implementation for the backend database using PostgreSQL and Prisma ORM.

## Architecture Decisions
1. **Prisma ORM**: Chosen for its robust type-safety with TypeScript and easy migration system.
2. **PostgreSQL**: Selected for its support of advanced data types and geospatial-friendly features if we decide to add PostGIS later. Currently, we store `currentLat` and `currentLng` as Floats which is sufficient for basic distance calculations.
3. **Normalized Schema**: User and Driver are split into `User` and `Driver` (profile) models. `User` handles authentication, while `Driver` handles driver-specific fields like `licenseNumber` and `isOnline`.
4. **Enums**: Used extensively (`Role`, `RideStatus`, `VerificationStatus`, `PaymentStatus`) for strict state management at the database level.
5. **Cascading Deletes**: Configured on relations like `Vehicle` -> `Driver` to maintain data integrity when records are removed.

## Local Database Setup & Migration Strategy

To set up the database locally and run migrations, follow these steps:

1. **Install PostgreSQL** (if not already installed) or use a Docker container:
   ```bash
   docker run --name campus-postgres -e POSTGRES_PASSWORD=postgres -p 5432:5432 -d postgres
   ```

2. **Configure Environment Variables**:
   In the `backend` folder, update the `.env` file with your connection string:
   ```env
   DATABASE_URL="postgresql://postgres:postgres@localhost:5432/campus_mobility?schema=public"
   ```

3. **Run Migrations**:
   The migration strategy relies on Prisma Migrate. Every time you change `schema.prisma`, run:
   ```bash
   npx prisma migrate dev --name init
   ```
   This will generate a `.sql` migration file in `prisma/migrations/` and apply it to the database, ensuring your database schema is perfectly synced with Prisma.

4. **Generate Prisma Client**:
   This usually happens automatically after migrating, but you can trigger it manually:
   ```bash
   npx prisma generate
   ```

5. **Seed the Database**:
   We have created a robust seed script that creates a System Admin, 2 Passengers, 2 Drivers (with their vehicles), and historical ride records.
   Run the seed script via:
   ```bash
   npx prisma db seed
   ```

## Next Steps
Once the database is configured, we can proceed to **Phase 3: Backend Implementation**, where we will write the actual Express.js REST APIs and hook them up to the database using the Prisma Client.
