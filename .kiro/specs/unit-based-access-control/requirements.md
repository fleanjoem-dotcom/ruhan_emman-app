# Requirements Document

## Introduction

This document specifies the requirements for implementing strict unit-based access control in the SynThera healthcare system. The system currently has inconsistent access control rules where physicians and nurses can see patients across different units through fallback mechanisms. This feature will enforce strict unit-based isolation where healthcare providers can only access patients within their assigned unit, ensuring proper data segregation and privacy compliance.

## Glossary

- **System**: The SynThera healthcare application
- **User**: Any authenticated account in the system (Administrator, Physician, Nurse, Pharmacist, or Patient)
- **Patient_Record**: A complete patient medical record including demographics, vitals, medications, labs, notes, and alerts
- **Unit**: A hospital organizational division (ICU, ER, NICU, PICU, General) assigned to both users and patients
- **Access_Control_Engine**: The component responsible for filtering and authorizing access to patient records
- **Administrator**: A user with roleCode '01' who has full system access
- **Physician**: A user with roleCode '02' who provides medical care
- **Nurse**: A user with roleCode '03' who provides nursing care
- **Pharmacist**: A user with roleCode '04' who manages medications
- **Patient**: A user with roleCode '00' who is receiving care
- **Unit_Assignment**: The unit field on a User or Patient_Record that determines access boundaries
- **Cross_Unit_Access**: Any attempt to view or modify data belonging to a different unit
- **Alert**: A clinical notification associated with a patient's condition
- **Patient_List**: The filtered collection of patients visible to a user based on access control rules

## Requirements

### Requirement 1: Unit Assignment Enforcement

**User Story:** As a system administrator, I want all healthcare providers and patients to have mandatory unit assignments, so that access control boundaries are clearly defined.

#### Acceptance Criteria

1. WHEN a Physician account is created, THE System SHALL require a unit assignment from the set {ICU, ER, NICU, PICU, General}
2. WHEN a Nurse account is created, THE System SHALL require a unit assignment from the set {ICU, ER, NICU, PICU, General}
3. WHEN a Pharmacist account is created, THE System SHALL require a unit assignment from the set {ICU, ER, NICU, PICU, General}
4. WHEN a Patient account is created, THE System SHALL require a unit assignment from the set {ICU, ER, NICU, PICU, General}
5. WHEN a Patient_Record is created, THE System SHALL require a unit assignment matching the patient's account unit
6. IF a User with roleCode '02', '03', or '04' has no unit assignment, THEN THE System SHALL prevent login and display an error message
7. IF a Patient_Record has no unit assignment, THEN THE System SHALL exclude it from all patient lists

### Requirement 2: Strict Unit-Based Patient Access for Physicians

**User Story:** As a physician, I want to see only patients in my assigned unit, so that I focus on patients under my care and maintain data privacy.

#### Acceptance Criteria

1. WHEN a Physician requests the patient list, THE Access_Control_Engine SHALL return only Patient_Records where patient.unit equals physician.unit
2. WHEN a Physician attempts to view a Patient_Record, THE Access_Control_Engine SHALL deny access if patient.unit does not equal physician.unit
3. THE Access_Control_Engine SHALL NOT use the assignedPhysician field as an access criterion for physicians
4. WHEN a Physician with unit 'ICU' requests patients, THE Access_Control_Engine SHALL return only patients with unit 'ICU'
5. WHEN a Physician with unit 'ICU' attempts to access a patient with unit 'ER', THE Access_Control_Engine SHALL deny access

### Requirement 3: Strict Unit-Based Patient Access for Nurses

**User Story:** As a nurse, I want to see only patients in my assigned ward, so that I can provide focused care to my unit's patients.

#### Acceptance Criteria

1. WHEN a Nurse requests the patient list, THE Access_Control_Engine SHALL return only Patient_Records where patient.ward equals nurse.assignedWard
2. WHEN a Nurse with no assignedWard but with a unit field requests patients, THE Access_Control_Engine SHALL return only Patient_Records where patient.unit equals nurse.unit
3. WHEN a Nurse attempts to view a Patient_Record, THE Access_Control_Engine SHALL deny access if patient.ward does not equal nurse.assignedWard
4. WHEN a Nurse with assignedWard 'ICU' requests patients, THE Access_Control_Engine SHALL return only patients with ward 'ICU'
5. WHEN a Nurse with assignedWard 'ICU' attempts to access a patient with ward 'ER', THE Access_Control_Engine SHALL deny access

### Requirement 4: Strict Unit-Based Patient Access for Pharmacists

**User Story:** As a pharmacist, I want to see only patients in my assigned unit, so that I can manage medications for my unit's patients.

#### Acceptance Criteria

1. WHEN a Pharmacist requests the patient list, THE Access_Control_Engine SHALL return only Patient_Records where patient.unit equals pharmacist.unit
2. WHEN a Pharmacist attempts to view a Patient_Record, THE Access_Control_Engine SHALL deny access if patient.unit does not equal pharmacist.unit
3. WHEN a Pharmacist with unit 'NICU' requests patients, THE Access_Control_Engine SHALL return only patients with unit 'NICU'
4. WHEN a Pharmacist with unit 'NICU' attempts to access a patient with unit 'PICU', THE Access_Control_Engine SHALL deny access

### Requirement 5: Patient Self-Access

**User Story:** As a patient, I want to see only my own medical record, so that my privacy is protected.

#### Acceptance Criteria

1. WHEN a Patient requests the patient list, THE Access_Control_Engine SHALL return only the Patient_Record where patient.patientId equals the user's id
2. WHEN a Patient attempts to view a Patient_Record, THE Access_Control_Engine SHALL deny access if patient.patientId does not equal the user's id
3. THE Access_Control_Engine SHALL NOT use unit matching for Patient role access control

### Requirement 6: Administrator Full Access

**User Story:** As an administrator, I want to see all patients across all units, so that I can manage the entire system.

#### Acceptance Criteria

1. WHEN an Administrator requests the patient list, THE Access_Control_Engine SHALL return all Patient_Records regardless of unit
2. WHEN an Administrator attempts to view any Patient_Record, THE Access_Control_Engine SHALL grant access
3. THE Access_Control_Engine SHALL NOT apply unit-based filtering to Administrator accounts

### Requirement 7: Unit-Based Alert Filtering

**User Story:** As a healthcare provider, I want to see only alerts for patients in my unit, so that I am not distracted by alerts outside my scope of care.

#### Acceptance Criteria

1. WHEN a Physician requests active alerts, THE System SHALL return only Alerts where the associated Patient_Record.unit equals physician.unit
2. WHEN a Nurse requests active alerts, THE System SHALL return only Alerts where the associated Patient_Record.ward equals nurse.assignedWard
3. WHEN a Pharmacist requests active alerts, THE System SHALL return only Alerts where the associated Patient_Record.unit equals pharmacist.unit
4. WHEN an Administrator requests active alerts, THE System SHALL return all Alerts regardless of unit
5. WHEN a Patient requests active alerts, THE System SHALL return only Alerts where the associated Patient_Record.patientId equals the user's id

### Requirement 8: Unit-Based User List Filtering

**User Story:** As a healthcare provider, I want to see only other users in my unit, so that I can collaborate with my immediate team.

#### Acceptance Criteria

1. WHEN a Physician requests the user list, THE System SHALL return only Users where user.unit equals physician.unit OR user.roleCode equals '01'
2. WHEN a Nurse requests the user list, THE System SHALL return only Users where user.unit equals nurse.unit OR user.assignedWard equals nurse.assignedWard OR user.roleCode equals '01'
3. WHEN a Pharmacist requests the user list, THE System SHALL return only Users where user.unit equals pharmacist.unit OR user.roleCode equals '01'
4. WHEN an Administrator requests the user list, THE System SHALL return all Users regardless of unit
5. WHEN a Patient requests the user list, THE System SHALL return only the Patient's assigned physician and assigned nurse

### Requirement 9: Cross-Unit Access Denial

**User Story:** As a system administrator, I want all cross-unit access attempts to be blocked, so that unit boundaries are strictly enforced.

#### Acceptance Criteria

1. WHEN a User attempts to access a Patient_Record outside their unit, THE System SHALL return an empty result or access denied message
2. WHEN a User attempts to view patient details for a cross-unit patient, THE System SHALL display an "Access Denied" message
3. THE System SHALL NOT display cross-unit patients in search results
4. THE System SHALL NOT display cross-unit patients in filtered lists
5. WHEN a User attempts to modify a Patient_Record outside their unit, THE System SHALL reject the operation and log an audit event

### Requirement 10: Unit Assignment Validation

**User Story:** As a system administrator, I want unit assignments to be validated during user and patient creation, so that invalid units cannot be assigned.

#### Acceptance Criteria

1. WHEN a User is created with an invalid unit value, THE System SHALL reject the creation and return an error message listing valid units
2. WHEN a Patient_Record is created with an invalid unit value, THE System SHALL reject the creation and return an error message listing valid units
3. THE System SHALL accept only the following unit values: 'ICU', 'ER', 'NICU', 'PICU', 'General'
4. WHEN a User's unit is updated, THE System SHALL validate the new unit value against the allowed set
5. WHEN a Patient_Record's unit is updated, THE System SHALL validate the new unit value against the allowed set

### Requirement 11: Audit Logging for Access Control

**User Story:** As a compliance officer, I want all access control decisions to be logged, so that I can audit who accessed which patient records.

#### Acceptance Criteria

1. WHEN a User successfully accesses a Patient_Record, THE System SHALL create an audit log entry with userId, patientId, timestamp, and action 'PATIENT_ACCESS'
2. WHEN a User is denied access to a Patient_Record, THE System SHALL create an audit log entry with userId, attempted patientId, timestamp, action 'ACCESS_DENIED', and reason 'UNIT_MISMATCH'
3. WHEN a User's unit assignment is changed, THE System SHALL create an audit log entry with userId, old unit, new unit, timestamp, and action 'UNIT_REASSIGNMENT'
4. WHEN a Patient_Record's unit is changed, THE System SHALL create an audit log entry with patientId, old unit, new unit, timestamp, and action 'PATIENT_UNIT_CHANGE'
5. THE System SHALL retain audit logs for a minimum of 90 days

### Requirement 12: Backward Compatibility and Migration

**User Story:** As a system administrator, I want existing users and patients without unit assignments to be handled gracefully, so that the system remains operational during migration.

#### Acceptance Criteria

1. WHEN the System detects a User with roleCode '02', '03', or '04' and no unit assignment, THE System SHALL assign a default unit of 'General'
2. WHEN the System detects a Patient_Record with no unit assignment, THE System SHALL assign a default unit of 'General'
3. WHEN the System performs default unit assignment, THE System SHALL create an audit log entry with the assignment details
4. THE System SHALL perform default unit assignment only once per user or patient record
5. WHEN an Administrator views users or patients with default-assigned units, THE System SHALL display a visual indicator that the unit was auto-assigned
