# Requirements Document

## Introduction

This document specifies the requirements for implementing unit-based visibility filtering for the patient role in the SynThera healthcare system. The feature ensures that patients can only see nurses and physicians who belong to the same unit as them, while maintaining full visibility for clinical staff (nurses and physicians) across all units.

## Glossary

- **Patient_User**: A user account with roleCode '00' representing a patient in the system
- **Physician_User**: A user account with roleCode '02' representing a physician in the system
- **Nurse_User**: A user account with roleCode '03' representing a nurse in the system
- **Staff_Member**: A collective term for Physician_User and Nurse_User
- **Unit**: A hospital department identifier that can be 'ICU', 'ER', 'NICU', 'PICU', or 'General'
- **Visibility_Filter**: A mechanism that determines which Staff_Members are visible to a Patient_User
- **Staff_List_View**: Any user interface component that displays a list or collection of Staff_Members
- **Dashboard**: The main interface view where users see relevant information after login
- **AppContext**: The React context managing user state and patient data in the application

## Requirements

### Requirement 1: Patient Unit-Based Staff Visibility

**User Story:** As a patient, I want to see only the nurses and physicians assigned to my unit, so that I can identify the staff members who are directly responsible for my care.

#### Acceptance Criteria

1. WHEN a Patient_User views a Staff_List_View, THE Visibility_Filter SHALL display only Staff_Members whose unit field matches the Patient_User's unit field
2. WHEN a Patient_User is assigned to the ER unit, THE Visibility_Filter SHALL display only Staff_Members with unit field equal to 'ER'
3. WHEN a Patient_User is assigned to the ICU unit, THE Visibility_Filter SHALL display only Staff_Members with unit field equal to 'ICU'
4. WHEN a Patient_User is assigned to the NICU unit, THE Visibility_Filter SHALL display only Staff_Members with unit field equal to 'NICU'
5. WHEN a Patient_User is assigned to the PICU unit, THE Visibility_Filter SHALL display only Staff_Members with unit field equal to 'PICU'
6. WHEN a Patient_User is assigned to the General unit, THE Visibility_Filter SHALL display only Staff_Members with unit field equal to 'General'

### Requirement 2: Clinical Staff Full Visibility

**User Story:** As a nurse or physician, I want to see all patients and staff across all units, so that I can coordinate care and respond to cross-unit needs.

#### Acceptance Criteria

1. WHEN a Physician_User views a Staff_List_View, THE Visibility_Filter SHALL display all Staff_Members regardless of unit assignment
2. WHEN a Nurse_User views a Staff_List_View, THE Visibility_Filter SHALL display all Staff_Members regardless of unit assignment
3. WHEN a Physician_User views patient lists, THE System SHALL display all patients across all units
4. WHEN a Nurse_User views patient lists, THE System SHALL display all patients across all units

### Requirement 3: Administrator Full Visibility

**User Story:** As an administrator, I want to see all users and patients across all units, so that I can manage the system effectively.

#### Acceptance Criteria

1. WHEN a user with roleCode '01' views any Staff_List_View, THE System SHALL display all Staff_Members regardless of unit assignment
2. WHEN a user with roleCode '01' views patient lists, THE System SHALL display all patients regardless of unit assignment

### Requirement 4: Visibility Filter Application Scope

**User Story:** As a system designer, I want the visibility filter to apply consistently across all views where patients can see staff information, so that the security model is uniform.

#### Acceptance Criteria

1. WHEN a Patient_User accesses the Dashboard, THE Visibility_Filter SHALL apply to all Staff_Member displays within the Dashboard
2. WHEN a Patient_User accesses staff profile views, THE Visibility_Filter SHALL apply to staff profile listings
3. WHEN a Patient_User accesses any view containing Staff_Member information, THE Visibility_Filter SHALL apply the unit-based filtering rules
4. THE Visibility_Filter SHALL NOT apply to patient-to-patient visibility (patients may see other patients based on existing access rules)

### Requirement 5: Filter Implementation in AppContext

**User Story:** As a developer, I want the visibility filtering logic centralized in AppContext, so that all components can access consistent filtered data.

#### Acceptance Criteria

1. THE AppContext SHALL provide a function that returns filtered Staff_Members based on the current user's role and unit
2. WHEN the current user is a Patient_User, THE filter function SHALL return only Staff_Members matching the Patient_User's unit
3. WHEN the current user is a Physician_User or Nurse_User, THE filter function SHALL return all Staff_Members
4. WHEN the current user is an Administrator, THE filter function SHALL return all Staff_Members
5. THE filter function SHALL accept a list of users as input and return a filtered list as output

### Requirement 6: Unit Field Validation

**User Story:** As a system designer, I want to ensure that all users have valid unit assignments, so that the visibility filter operates correctly.

#### Acceptance Criteria

1. WHEN a Patient_User account is created, THE System SHALL require a unit field with a value from the set {'ICU', 'ER', 'NICU', 'PICU', 'General'}
2. WHEN a Staff_Member account is created, THE System SHALL require a unit field with a value from the set {'ICU', 'ER', 'NICU', 'PICU', 'General'}
3. IF a user's unit field is undefined or null, THEN THE System SHALL treat the user as assigned to 'General' unit for filtering purposes
4. THE System SHALL validate that unit field values match the allowed set before applying visibility filters

### Requirement 7: Visibility Filter Performance

**User Story:** As a user, I want the staff list to load quickly, so that I can access information without delay.

#### Acceptance Criteria

1. WHEN a Patient_User requests a Staff_List_View, THE Visibility_Filter SHALL complete filtering within 100 milliseconds for lists containing up to 1000 Staff_Members
2. THE Visibility_Filter SHALL use in-memory filtering operations without requiring database queries
3. THE Visibility_Filter SHALL not cause visible UI delays or loading indicators for typical user counts (fewer than 500 users)

### Requirement 8: Backward Compatibility

**User Story:** As a system maintainer, I want the visibility filter to work with existing user data, so that no data migration is required.

#### Acceptance Criteria

1. WHEN the Visibility_Filter encounters a Patient_User without a unit field, THE System SHALL default to 'General' unit for filtering purposes
2. WHEN the Visibility_Filter encounters a Staff_Member without a unit field, THE System SHALL default to 'General' unit for filtering purposes
3. THE Visibility_Filter SHALL operate correctly with the existing User and Patient data structures without requiring schema changes
4. THE System SHALL continue to support all existing role-based access control rules in addition to the new visibility filtering

### Requirement 9: Filter Transparency and Debugging

**User Story:** As a developer, I want to understand which filtering rules are being applied, so that I can debug visibility issues effectively.

#### Acceptance Criteria

1. WHEN the Visibility_Filter is applied, THE System SHALL log the current user's role and unit to the browser console in development mode
2. WHEN the Visibility_Filter produces an empty result set, THE System SHALL log a warning indicating no Staff_Members match the filter criteria
3. THE filter function SHALL include clear parameter names and return types for maintainability
4. THE filter function SHALL include inline comments explaining the filtering logic for each role type

### Requirement 10: No Impact on Access Control

**User Story:** As a security architect, I want to ensure that visibility filtering does not affect existing access control mechanisms, so that security boundaries remain intact.

#### Acceptance Criteria

1. THE Visibility_Filter SHALL only affect what Staff_Members are displayed in user interfaces
2. THE Visibility_Filter SHALL NOT modify or bypass existing authentication mechanisms
3. THE Visibility_Filter SHALL NOT modify or bypass existing authorization checks for patient data access
4. WHEN a Patient_User attempts to access a Staff_Member profile directly (via URL or API), THE System SHALL apply existing access control rules independently of the Visibility_Filter
