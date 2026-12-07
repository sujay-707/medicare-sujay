-- Prevent active appointment double-booking
CREATE UNIQUE INDEX "appointments_doctor_slot_unique"
ON "appointments" ("doctorId", "appointmentDate", "slotTime")
WHERE "status" <> 'CANCELLED';

-- Prevent negative medicine stock
ALTER TABLE "medicines"
ADD CONSTRAINT "medicines_stock_nonnegative_check"
CHECK ("stock" >= 0);