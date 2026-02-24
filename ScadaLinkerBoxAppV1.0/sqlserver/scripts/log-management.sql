-- SQL Server Log Management Script
-- Prevents log file growth issues
-- Run this script after database creation

USE SCADA_Linker;
GO

-- Set database recovery model to SIMPLE (reduces log growth)
-- For production, consider FULL with regular backups
ALTER DATABASE SCADA_Linker SET RECOVERY SIMPLE;
GO

-- Set auto-shrink to prevent log file from growing indefinitely
-- Note: Auto-shrink can impact performance, use with caution
ALTER DATABASE SCADA_Linker SET AUTO_SHRINK ON;
GO

-- Set initial log file size and max size
-- Adjust these values based on your needs
ALTER DATABASE SCADA_Linker
MODIFY FILE (
    NAME = SCADA_Linker_log,
    MAXSIZE = 512MB,  -- Maximum log file size
    FILEGROWTH = 64MB  -- Growth increment
);
GO

-- Set initial data file size and max size
ALTER DATABASE SCADA_Linker
MODIFY FILE (
    NAME = SCADA_Linker,
    MAXSIZE = 10GB,  -- Express edition limit
    FILEGROWTH = 256MB
);
GO

-- Shrink log file if it's already large
DBCC SHRINKFILE (SCADA_Linker_log, 64);
GO

-- Display current database file sizes
SELECT 
    name AS [File Name],
    type_desc AS [Type],
    size * 8 / 1024 AS [Size (MB)],
    max_size * 8 / 1024 AS [Max Size (MB)],
    growth AS [Growth],
    is_percent_growth AS [Is Percent Growth]
FROM sys.database_files;
GO

PRINT 'Log management configuration completed successfully!';
GO

