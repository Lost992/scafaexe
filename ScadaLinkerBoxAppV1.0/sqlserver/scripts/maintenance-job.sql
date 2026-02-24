-- SQL Server Maintenance Job
-- Creates a SQL Server Agent job to automatically shrink log files
-- Run this script to set up automatic log maintenance

USE msdb;
GO

-- Check if job already exists
IF EXISTS (SELECT * FROM msdb.dbo.sysjobs WHERE name = 'SCADA_Linker_Log_Maintenance')
BEGIN
    PRINT 'Job already exists. Dropping existing job...';
    EXEC sp_delete_job @job_name = 'SCADA_Linker_Log_Maintenance';
END
GO

-- Create job
EXEC sp_add_job
    @job_name = 'SCADA_Linker_Log_Maintenance',
    @description = 'Automatically shrink SCADA_Linker log file to prevent bloat',
    @category_name = 'Database Maintenance',
    @enabled = 1;
GO

-- Add job step
EXEC sp_add_jobstep
    @job_name = 'SCADA_Linker_Log_Maintenance',
    @step_name = 'Shrink Log File',
    @subsystem = 'TSQL',
    @command = '
USE SCADA_Linker;
GO

-- Check log file size before shrinking
DECLARE @LogSizeMB FLOAT;
SELECT @LogSizeMB = CAST(size * 8.0 / 1024 AS FLOAT)
FROM sys.database_files
WHERE type_desc = ''LOG'';

-- Only shrink if log file is larger than 128MB
IF @LogSizeMB > 128
BEGIN
    PRINT ''Log file size: '' + CAST(@LogSizeMB AS VARCHAR(20)) + '' MB'';
    PRINT ''Shrinking log file...'';
    
    DBCC SHRINKFILE (SCADA_Linker_log, 64);
    
    PRINT ''Log file shrunk successfully!'';
END
ELSE
BEGIN
    PRINT ''Log file size is acceptable: '' + CAST(@LogSizeMB AS VARCHAR(20)) + '' MB'';
END
GO
',
    @retry_attempts = 3,
    @retry_interval = 5;
GO

-- Create schedule (run daily at 2 AM)
EXEC sp_add_schedule
    @schedule_name = 'Daily_Log_Maintenance',
    @freq_type = 4,  -- Daily
    @freq_interval = 1,
    @active_start_time = 020000;  -- 2:00 AM
GO

-- Attach schedule to job
EXEC sp_attach_schedule
    @job_name = 'SCADA_Linker_Log_Maintenance',
    @schedule_name = 'Daily_Log_Maintenance';
GO

-- Assign job to local server
EXEC sp_add_jobserver
    @job_name = 'SCADA_Linker_Log_Maintenance',
    @server_name = '(local)';
GO

PRINT 'Log maintenance job created successfully!';
PRINT 'Job will run daily at 2:00 AM';
GO

-- Display job information
SELECT 
    name AS [Job Name],
    enabled AS [Enabled],
    description AS [Description]
FROM msdb.dbo.sysjobs
WHERE name = 'SCADA_Linker_Log_Maintenance';
GO

