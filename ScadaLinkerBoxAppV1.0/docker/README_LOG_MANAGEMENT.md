# SQL Server Log File Management

คู่มือการจัดการ SQL Server log files เพื่อป้องกัน log file บวม

## 🎯 วัตถุประสงค์

ป้องกัน SQL Server log files จาก:
- การบวม (bloat) ที่ไม่จำเป็น
- การใช้ disk space มากเกินไป
- Performance degradation จาก log file ที่ใหญ่เกินไป

## 🔧 การตั้งค่าอัตโนมัติ

เมื่อรัน SQL Server ด้วย `docker-compose.test.yml` ระบบจะตั้งค่าอัตโนมัติ:

1. **Recovery Model:** `SIMPLE`
   - ลด log growth อย่างมาก
   - เหมาะสำหรับ testing/development

2. **Auto-Shrink:** `ON`
   - Shrink logs อัตโนมัติเมื่อจำเป็น

3. **Max Log Size:** `512MB`
   - จำกัดขนาด log file สูงสุด

4. **Log Growth:** `64MB`
   - Growth increment ที่เหมาะสม

## 📝 วิธีใช้งาน

### Manual Log Shrinking

```bash
# Shrink log files manually
./docker/shrink-logs.sh

# หรือใช้ Docker exec โดยตรง
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -d SCADA_Linker \
  -Q "DBCC SHRINKFILE (SCADA_Linker_log, 64)"
```

### Check Log File Size

```bash
# ตรวจสอบขนาด log file
docker-compose exec sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -d SCADA_Linker \
  -Q "DBCC SQLPERF(LOGSPACE)"
```

### Setup Maintenance Job (Optional)

```bash
# สร้าง SQL Server Agent job สำหรับ shrink logs อัตโนมัติ
./docker/setup-maintenance-job.sh
```

Job จะรันทุกวันเวลา 2:00 AM และจะ shrink log file ถ้าขนาดเกิน 128MB

## ⏰ Scheduled Maintenance

### Linux/macOS (Crontab)

```bash
# Edit crontab
crontab -e

# Add this line (shrink logs daily at 2 AM)
0 2 * * * cd /path/to/ScadaLinkerBoxAppV1.0 && ./docker/shrink-logs.sh >> /var/log/sqlserver-shrink.log 2>&1
```

### Windows (Task Scheduler)

1. Open Task Scheduler
2. Create Basic Task
3. Set trigger: Daily at 2:00 AM
4. Action: Start a program
5. Program: `bash` หรือ `wsl`
6. Arguments: `-c "cd /path/to/project && ./docker/shrink-logs.sh"`

## 📊 Monitoring

### Check Current Log Size

```sql
USE SCADA_Linker;
GO

-- Check log space usage
DBCC SQLPERF(LOGSPACE);
GO

-- View file sizes
SELECT 
    name AS [File Name],
    type_desc AS [Type],
    CAST(size * 8.0 / 1024 AS DECIMAL(10,2)) AS [Size (MB)],
    CAST(max_size * 8.0 / 1024 AS DECIMAL(10,2)) AS [Max Size (MB)],
    CAST(FILEPROPERTY(name, 'SpaceUsed') * 8.0 / 1024 AS DECIMAL(10,2)) AS [Used (MB)]
FROM sys.database_files;
GO
```

### Alert When Log is Large

สร้าง script เพื่อตรวจสอบและแจ้งเตือน:

```bash
#!/bin/bash
# check-log-size.sh

LOG_SIZE=$(docker-compose exec -T sqlserver /opt/mssql-tools/bin/sqlcmd \
  -S localhost -U sa -P "ScadaLinker@2025!" \
  -d SCADA_Linker \
  -Q "SELECT CAST(size * 8.0 / 1024 AS INT) FROM sys.database_files WHERE type_desc = 'LOG'" \
  -h -1 -W | tail -1)

if [ "$LOG_SIZE" -gt 256 ]; then
    echo "⚠️ Warning: Log file is ${LOG_SIZE}MB (larger than 256MB)"
    echo "Running shrink..."
    ./docker/shrink-logs.sh
fi
```

## 🔍 Troubleshooting

### Log File Still Growing

1. **Check Recovery Model:**
   ```sql
   SELECT name, recovery_model_desc FROM sys.databases WHERE name = 'SCADA_Linker';
   ```
   ควรเป็น `SIMPLE`

2. **Check for Long-Running Transactions:**
   ```sql
   SELECT * FROM sys.dm_tran_active_transactions;
   ```

3. **Force Shrink:**
   ```sql
   USE SCADA_Linker;
   ALTER DATABASE SCADA_Linker SET RECOVERY SIMPLE;
   DBCC SHRINKFILE (SCADA_Linker_log, 64);
   ```

### Auto-Shrink Not Working

Auto-shrink อาจไม่ทำงานถ้า:
- มี active transactions
- Database กำลังถูก backup
- มี replication

แก้ไขโดย:
1. Shrink manually: `./docker/shrink-logs.sh`
2. Check for blocking processes
3. Wait for maintenance window

## 📚 Best Practices

1. **Regular Monitoring:** ตรวจสอบ log size สัปดาห์ละครั้ง
2. **Scheduled Shrinking:** ตั้งค่าให้ shrink อัตโนมัติทุกวัน/ทุกสัปดาห์
3. **Backup Before Shrinking:** Backup database ก่อน shrink (ถ้าเป็น production)
4. **Use SIMPLE Recovery:** สำหรับ testing/development
5. **Monitor Disk Space:** ตรวจสอบ disk space เป็นประจำ

## ⚠️ Important Notes

- **SIMPLE Recovery Model:** ไม่สามารถทำ point-in-time recovery ได้
- **Auto-Shrink:** อาจกระทบ performance ระหว่าง shrink
- **Production:** ควรใช้ FULL recovery model พร้อม regular backups แทน

## 📁 Related Files

- `docker/sqlserver-log-management.sql` - Initial configuration
- `docker/shrink-logs.sh` - Manual shrink script
- `docker/setup-log-management.sh` - Setup script
- `docker/sqlserver-maintenance-job.sql` - SQL Agent job
- `docker/setup-maintenance-job.sh` - Job setup script

