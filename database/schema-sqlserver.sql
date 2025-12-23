-- SQL Server Schema for Automation & Scheduling Platform

CREATE TABLE tbAutomations_Flows (
    Id INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    UserId INT NOT NULL,
    FlowName NVARCHAR(200) NOT NULL,
    Description NVARCHAR(1000) NULL DEFAULT '',
    Icon NVARCHAR(20) NOT NULL,
    FlowTypeId INT NOT NULL,
    Duration INT NULL,
    Regenerate INT NULL,
    BackfillEvents INT NULL,
    TriggerTypeId INT NULL,
    TriggerDelayMinutes INT NULL,
    AssignedTo NVARCHAR(10) NULL,
    IsPublished INT NOT NULL DEFAULT 1,
    IsDeleted INT NOT NULL DEFAULT 0,
    CreatedDate DATETIME DEFAULT GETUTCDATE(),
    UpdatedAt DATETIME
);

CREATE TABLE tbAutomations_ActionTypes (
    Id INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    ActionType NVARCHAR(50) NOT NULL
);
INSERT INTO tbAutomations_ActionTypes (ActionType) VALUES ('In-app message'), ('Email'), ('Push notification');

CREATE TABLE tbAutomations_FlowTypes (
    Id INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    FlowType NVARCHAR(50) NOT NULL
);
INSERT INTO tbAutomations_FlowTypes (FlowType) VALUES ('Dynamic'), ('Static'), ('Recurring'), ('Event-Triggered');

CREATE TABLE tbAutomations_FlowTriggers (
    Id INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    TriggerType NVARCHAR(50) NOT NULL
);
INSERT INTO tbAutomations_FlowTriggers (TriggerType) VALUES ('Onboarding'), ('New record'), ('Goal achieved'), ('Workout completed');

CREATE TABLE tbAutomations_FlowEvents (
    Id INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    FlowId INT NOT NULL,
    ActionTypeId INT NOT NULL,
    RelativeDay INT NULL,
    AbsoluteDay DATETIME NULL,
    SequenceOrder INT NOT NULL DEFAULT 0,
    ActionData NVARCHAR(MAX) NULL
);

CREATE TABLE tbAutomations_FlowAssignments (
    Id INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    FlowId INT NOT NULL,
    ClientId INT NOT NULL,
    StartDate DATETIME NOT NULL
);

CREATE TABLE tbAutomations_ScheduledActions (
    Id INT NOT NULL IDENTITY(1,1) PRIMARY KEY,
    AssignmentId INT NULL,
    CalendarEventId INT NOT NULL,
    TrainerId INT NOT NULL,
    ClientId INT NOT NULL,
    ScheduledAt DATETIME NOT NULL,
    ExecutedAt DATETIME NULL,
    Status NVARCHAR(50) NOT NULL
);

