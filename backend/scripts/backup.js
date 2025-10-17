import { exec } from 'child_process'
import fs from 'fs'
import path from 'path'
import { promisify } from 'util'
import { fileURLToPath } from 'url'
import cron from 'node-cron'
import dotenv from 'dotenv'

dotenv.config()

const execAsync = promisify(exec)
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

/**
 * Database backup and recovery system for MongoDB
 */

class BackupManager {
  constructor() {
    this.backupDir = process.env.BACKUP_STORAGE_PATH || path.join(__dirname, '../backups')
    this.retentionDays = parseInt(process.env.BACKUP_RETENTION_DAYS) || 30
    this.mongoUri = process.env.MONGODB_URI
    this.dbName = process.env.DB_NAME || 'menged-cars'
    
    // Ensure backup directory exists
    if (!fs.existsSync(this.backupDir)) {
      fs.mkdirSync(this.backupDir, { recursive: true })
    }
  }

  /**
   * Create a full database backup
   */
  async createBackup(type = 'scheduled') {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const backupName = `menged-cars-backup-${timestamp}`
    const backupPath = path.join(this.backupDir, backupName)

    try {
      console.log(`Starting ${type} backup: ${backupName}`)
      
      // Create backup directory
      fs.mkdirSync(backupPath, { recursive: true })

      // MongoDB dump command
      const mongodumpCmd = `mongodump --uri="${this.mongoUri}" --out="${backupPath}"`
      
      const startTime = Date.now()
      await execAsync(mongodumpCmd)
      const duration = Date.now() - startTime

      // Create backup metadata
      const metadata = {
        name: backupName,
        type,
        timestamp: new Date().toISOString(),
        duration: `${duration}ms`,
        size: await this.getDirectorySize(backupPath),
        collections: await this.getCollectionList(backupPath),
        mongoUri: this.mongoUri.replace(/\/\/.*@/, '//***:***@'), // Hide credentials
        status: 'completed'
      }

      // Save metadata
      fs.writeFileSync(
        path.join(backupPath, 'metadata.json'),
        JSON.stringify(metadata, null, 2)
      )

      // Compress backup
      const compressedPath = await this.compressBackup(backupPath)
      
      // Remove uncompressed backup
      await this.removeDirectory(backupPath)

      console.log(`Backup completed successfully: ${compressedPath}`)
      console.log(`Backup size: ${this.formatBytes(metadata.size)}`)
      console.log(`Backup duration: ${duration}ms`)

      return {
        success: true,
        backupPath: compressedPath,
        metadata
      }

    } catch (error) {
      console.error('Backup failed:', error)
      
      // Clean up failed backup
      if (fs.existsSync(backupPath)) {
        await this.removeDirectory(backupPath)
      }

      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * Restore database from backup
   */
  async restoreBackup(backupPath, options = {}) {
    const { 
      dropDatabase = false,
      collections = null,
      dryRun = false 
    } = options

    try {
      console.log(`Starting database restore from: ${backupPath}`)

      // Check if backup file exists
      if (!fs.existsSync(backupPath)) {
        throw new Error(`Backup file not found: ${backupPath}`)
      }

      // Extract backup if compressed
      let extractedPath = backupPath
      if (backupPath.endsWith('.tar.gz')) {
        extractedPath = await this.extractBackup(backupPath)
      }

      // Read backup metadata
      const metadataPath = path.join(extractedPath, 'metadata.json')
      let metadata = {}
      if (fs.existsSync(metadataPath)) {
        metadata = JSON.parse(fs.readFileSync(metadataPath, 'utf8'))
      }

      if (dryRun) {
        console.log('DRY RUN - Would restore the following:')
        console.log('Backup metadata:', metadata)
        return { success: true, dryRun: true, metadata }
      }

      // Build mongorestore command
      let mongorestoreCmd = `mongorestore --uri="${this.mongoUri}"`
      
      if (dropDatabase) {
        mongorestoreCmd += ' --drop'
      }

      if (collections && Array.isArray(collections)) {
        // Restore specific collections only
        for (const collection of collections) {
          const collectionPath = path.join(extractedPath, this.dbName, `${collection}.bson`)
          if (fs.existsSync(collectionPath)) {
            const cmd = `${mongorestoreCmd} --collection=${collection} ${collectionPath}`
            await execAsync(cmd)
          }
        }
      } else {
        // Restore entire database
        mongorestoreCmd += ` ${path.join(extractedPath, this.dbName)}`
        await execAsync(mongorestoreCmd)
      }

      // Clean up extracted files if we extracted them
      if (extractedPath !== backupPath) {
        await this.removeDirectory(extractedPath)
      }

      console.log('Database restore completed successfully')

      return {
        success: true,
        metadata,
        restoredCollections: collections || metadata.collections || []
      }

    } catch (error) {
      console.error('Restore failed:', error)
      return {
        success: false,
        error: error.message
      }
    }
  }

  /**
   * List available backups
   */
  async listBackups() {
    try {
      const files = fs.readdirSync(this.backupDir)
      const backups = []

      for (const file of files) {
        if (file.endsWith('.tar.gz') && file.includes('menged-cars-backup')) {
          const filePath = path.join(this.backupDir, file)
          const stats = fs.statSync(filePath)
          
          // Try to extract metadata from filename
          const timestampMatch = file.match(/menged-cars-backup-(.+)\.tar\.gz/)
          const timestamp = timestampMatch ? timestampMatch[1].replace(/-/g, ':') : null

          backups.push({
            name: file,
            path: filePath,
            size: stats.size,
            sizeFormatted: this.formatBytes(stats.size),
            created: stats.birthtime,
            modified: stats.mtime,
            timestamp
          })
        }
      }

      // Sort by creation date (newest first)
      backups.sort((a, b) => new Date(b.created) - new Date(a.created))

      return backups

    } catch (error) {
      console.error('Failed to list backups:', error)
      return []
    }
  }

  /**
   * Clean old backups based on retention policy
   */
  async cleanOldBackups() {
    try {
      const backups = await this.listBackups()
      const cutoffDate = new Date()
      cutoffDate.setDate(cutoffDate.getDate() - this.retentionDays)

      let deletedCount = 0
      let freedSpace = 0

      for (const backup of backups) {
        if (backup.created < cutoffDate) {
          console.log(`Deleting old backup: ${backup.name}`)
          fs.unlinkSync(backup.path)
          deletedCount++
          freedSpace += backup.size
        }
      }

      console.log(`Cleaned ${deletedCount} old backups, freed ${this.formatBytes(freedSpace)}`)

      return {
        deletedCount,
        freedSpace: this.formatBytes(freedSpace)
      }

    } catch (error) {
      console.error('Failed to clean old backups:', error)
      return { deletedCount: 0, freedSpace: 0 }
    }
  }

  /**
   * Compress backup directory
   */
  async compressBackup(backupPath) {
    const compressedPath = `${backupPath}.tar.gz`
    const cmd = `tar -czf "${compressedPath}" -C "${path.dirname(backupPath)}" "${path.basename(backupPath)}"`
    
    await execAsync(cmd)
    return compressedPath
  }

  /**
   * Extract compressed backup
   */
  async extractBackup(compressedPath) {
    const extractDir = compressedPath.replace('.tar.gz', '')
    const cmd = `tar -xzf "${compressedPath}" -C "${path.dirname(compressedPath)}"`
    
    await execAsync(cmd)
    return extractDir
  }

  /**
   * Get directory size recursively
   */
  async getDirectorySize(dirPath) {
    let totalSize = 0

    const files = fs.readdirSync(dirPath)
    for (const file of files) {
      const filePath = path.join(dirPath, file)
      const stats = fs.statSync(filePath)

      if (stats.isDirectory()) {
        totalSize += await this.getDirectorySize(filePath)
      } else {
        totalSize += stats.size
      }
    }

    return totalSize
  }

  /**
   * Get list of collections in backup
   */
  async getCollectionList(backupPath) {
    const dbPath = path.join(backupPath, this.dbName)
    
    if (!fs.existsSync(dbPath)) {
      return []
    }

    const files = fs.readdirSync(dbPath)
    return files
      .filter(file => file.endsWith('.bson'))
      .map(file => file.replace('.bson', ''))
  }

  /**
   * Remove directory recursively
   */
  async removeDirectory(dirPath) {
    if (fs.existsSync(dirPath)) {
      fs.rmSync(dirPath, { recursive: true, force: true })
    }
  }

  /**
   * Format bytes to human readable format
   */
  formatBytes(bytes) {
    if (bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  /**
   * Get backup statistics
   */
  async getBackupStats() {
    const backups = await this.listBackups()
    
    const totalSize = backups.reduce((sum, backup) => sum + backup.size, 0)
    const oldestBackup = backups.length > 0 ? backups[backups.length - 1] : null
    const newestBackup = backups.length > 0 ? backups[0] : null

    return {
      totalBackups: backups.length,
      totalSize: this.formatBytes(totalSize),
      oldestBackup: oldestBackup ? oldestBackup.created : null,
      newestBackup: newestBackup ? newestBackup.created : null,
      retentionDays: this.retentionDays,
      backupDirectory: this.backupDir
    }
  }

  /**
   * Schedule automatic backups
   */
  scheduleBackups() {
    const schedule = process.env.BACKUP_SCHEDULE || '0 2 * * *' // Daily at 2 AM

    console.log(`Scheduling automatic backups: ${schedule}`)

    cron.schedule(schedule, async () => {
      console.log('Starting scheduled backup...')
      
      const result = await this.createBackup('scheduled')
      
      if (result.success) {
        console.log('Scheduled backup completed successfully')
        
        // Clean old backups after successful backup
        await this.cleanOldBackups()
      } else {
        console.error('Scheduled backup failed:', result.error)
      }
    })

    // Also schedule cleanup separately (weekly)
    cron.schedule('0 3 * * 0', async () => {
      console.log('Running weekly backup cleanup...')
      await this.cleanOldBackups()
    })
  }
}

// Create backup manager instance
const backupManager = new BackupManager()

// CLI interface
if (process.argv[2]) {
  const command = process.argv[2]
  const arg = process.argv[3]

  switch (command) {
    case 'create':
      backupManager.createBackup('manual').then(result => {
        console.log('Backup result:', result)
        process.exit(result.success ? 0 : 1)
      })
      break

    case 'restore':
      if (!arg) {
        console.error('Please provide backup path')
        process.exit(1)
      }
      backupManager.restoreBackup(arg).then(result => {
        console.log('Restore result:', result)
        process.exit(result.success ? 0 : 1)
      })
      break

    case 'list':
      backupManager.listBackups().then(backups => {
        console.log('Available backups:')
        backups.forEach(backup => {
          console.log(`- ${backup.name} (${backup.sizeFormatted}) - ${backup.created}`)
        })
        process.exit(0)
      })
      break

    case 'clean':
      backupManager.cleanOldBackups().then(result => {
        console.log('Cleanup result:', result)
        process.exit(0)
      })
      break

    case 'stats':
      backupManager.getBackupStats().then(stats => {
        console.log('Backup statistics:', stats)
        process.exit(0)
      })
      break

    default:
      console.log('Usage: node backup.js [create|restore|list|clean|stats] [backup-path]')
      process.exit(1)
  }
}

export default backupManager