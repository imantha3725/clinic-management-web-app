-- Procedure to Create Appointment with Conflict Check
CREATE OR REPLACE PROCEDURE sp_create_appointment (
    p_patient_id IN VARCHAR2,
    p_doctor_id IN VARCHAR2,
    p_appointment_date IN TIMESTAMP,
    p_reason IN VARCHAR2,
    p_appointment_id OUT NUMBER,
    p_status OUT VARCHAR2,
    p_message OUT VARCHAR2
) AS
    v_count NUMBER;
BEGIN
    -- Check if doctor is available (simplified check for overlap)
    SELECT COUNT(*)
    INTO v_count
    FROM appointments
    WHERE doctor_id = p_doctor_id
    AND status IN ('PENDING', 'CONFIRMED')
    AND appointment_date = p_appointment_date; -- Exact match for simplicity, can be range

    IF v_count > 0 THEN
        p_status := 'ERROR';
        p_message := 'Doctor is not available at this time.';
        p_appointment_id := NULL;
    ELSE
        INSERT INTO appointments (patient_id, doctor_id, appointment_date, reason, status)
        VALUES (p_patient_id, p_doctor_id, p_appointment_date, p_reason, 'PENDING')
        RETURNING appointment_id INTO p_appointment_id;

        -- Log the action
        INSERT INTO audit_logs (table_name, action, record_id, log_message)
        VALUES ('APPOINTMENTS', 'CREATE', TO_CHAR(p_appointment_id), 'Appointment created for Patient ' || p_patient_id);

        p_status := 'SUCCESS';
        p_message := 'Appointment created successfully.';
        COMMIT;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_status := 'ERROR';
        p_message := SQLERRM;
END;
/

-- Procedure to Update Appointment Status
CREATE OR REPLACE PROCEDURE sp_update_appointment_status (
    p_appointment_id IN NUMBER,
    p_new_status IN VARCHAR2,
    p_message OUT VARCHAR2
) AS
BEGIN
    UPDATE appointments
    SET status = p_new_status,
        updated_at = CURRENT_TIMESTAMP
    WHERE appointment_id = p_appointment_id;

    IF SQL%ROWCOUNT = 0 THEN
        p_message := 'Appointment not found.';
    ELSE
        -- Log the action
        INSERT INTO audit_logs (table_name, action, record_id, log_message)
        VALUES ('APPOINTMENTS', 'UPDATE', TO_CHAR(p_appointment_id), 'Status updated to ' || p_new_status);
        
        p_message := 'Status updated successfully.';
        COMMIT;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_message := SQLERRM;
END;
/

-- Procedure to Generate Invoice
CREATE OR REPLACE PROCEDURE sp_generate_invoice (
    p_appointment_id IN NUMBER,
    p_patient_id IN VARCHAR2,
    p_amount IN NUMBER,
    p_invoice_id OUT NUMBER,
    p_message OUT VARCHAR2
) AS
BEGIN
    INSERT INTO invoices (appointment_id, patient_id, amount, status)
    VALUES (p_appointment_id, p_patient_id, p_amount, 'PENDING')
    RETURNING invoice_id INTO p_invoice_id;

    INSERT INTO audit_logs (table_name, action, record_id, log_message)
    VALUES ('INVOICES', 'CREATE', TO_CHAR(p_invoice_id), 'Invoice generated for Appointment ' || p_appointment_id);

    p_message := 'Invoice generated successfully.';
    COMMIT;
EXCEPTION
    WHEN OTHERS THEN
        ROLLBACK;
        p_invoice_id := NULL;
        p_message := SQLERRM;
END;
/
