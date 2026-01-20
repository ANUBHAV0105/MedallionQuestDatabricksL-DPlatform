// ============================================
// THE MEDALLION QUEST - Mock Data & Game State
// ============================================

import { Quest, Medallion, UserProfile, Achievement, MedallionTier } from '@/types';

// ============================================
// MOCK USER PROFILE
// ============================================
export const mockUser: UserProfile = {
    id: 'user_001',
    username: 'DataExplorer',
    avatarUrl: undefined,
    title: 'Spark Initiate',
    currentTier: 'bronze',
    xp: 1250,
    totalXp: 1250,
    level: 2,
    sparkEnergy: 85,
    maxSparkEnergy: 100,
    streak: 7,
    questsCompleted: 3,
    achievements: [
        {
            id: 'ach_first_quest',
            name: 'First Steps',
            description: 'Complete your first quest',
            icon: '🎯',
            rarity: 'common',
            unlockedAt: new Date(),
        },
    ],
    unlockedMedallions: ['bronze'],
    createdAt: new Date('2026-01-01'),
};

// ============================================
// QUEST DATA (From Syllabus)
// ============================================
export const quests: Quest[] = [
    // ===== BRONZE TIER: The Ingestor =====
    {
        id: 'quest_bronze_001',
        name: 'The Auto-Loader Ritual',
        description: 'Master the ancient art of schema evolution and Auto Loader. Ingest data that shifts and transforms, yet never breaks your pipeline.',
        tier: 'bronze',
        category: 'The Ingestor',
        difficulty: 'initiate',
        xpReward: 350,
        sparkCost: 15,
        estimatedTime: '45 min',
        status: 'available',
        prerequisites: [],
        technicalSkill: 'Schema Evolution & Auto Loader',
        objectives: [
            { id: 'obj_1', description: 'Configure Auto Loader with schema hints', completed: false, type: 'code' },
            { id: 'obj_2', description: 'Handle schema evolution scenarios', completed: false, type: 'code' },
            { id: 'obj_3', description: 'Process streaming files to Delta', completed: false, type: 'code' },
        ],
        bossDescription: '🌪️ THE FILE STORM: Ingest 10,000 chaotic JSON files with varying schemas without a single failure.',
        codeTemplate: `# Auto Loader Configuration
# Your quest: Configure cloudFiles to handle evolving schemas

df = spark.readStream.format("cloudFiles")
  .option("cloudFiles.format", "json")
  # Add schema evolution options here
  .load("/mnt/landing/events/")

# Write to Delta table
df.writeStream
  .format("delta")
  .outputMode("append")
  # Complete the streaming write
  .start("/mnt/bronze/events")`,
        validationHints: [
            'Use cloudFiles.schemaEvolutionMode for automatic schema handling',
            'Consider cloudFiles.inferColumnTypes for better type inference',
            'Don\'t forget checkpointLocation for streaming reliability',
        ],
    },
    {
        id: 'quest_bronze_002',
        name: 'Lakeflow Legacy',
        description: 'Harness the power of Lakeflow Connect to bridge the gap between legacy databases and the modern Lakehouse.',
        tier: 'bronze',
        category: 'The Ingestor',
        difficulty: 'apprentice',
        xpReward: 450,
        sparkCost: 20,
        estimatedTime: '60 min',
        status: 'locked',
        prerequisites: ['quest_bronze_001'],
        technicalSkill: 'Lakeflow Connect (Native SQL/SaaS ingest)',
        objectives: [
            { id: 'obj_1', description: 'Set up Lakeflow connection to Postgres', completed: false, type: 'code' },
            { id: 'obj_2', description: 'Configure incremental sync', completed: false, type: 'code' },
            { id: 'obj_3', description: 'Validate data in Delta tables', completed: false, type: 'challenge' },
        ],
        bossDescription: '⚡ THE ORACLE\'S CONNECTION: Sync a live Postgres database to Delta in under 60 seconds.',
        codeTemplate: `# Lakeflow Connect Configuration
# Your quest: Establish a lightning-fast connection

CREATE OR REFRESH STREAMING TABLE bronze_customers
AS SELECT * FROM cloud_files(
  's3://your-bucket/postgres-cdc/',
  'json',
  map('cloudFiles.inferColumnTypes', 'true')
);

-- Configure the ingestion pipeline`,
        validationHints: [
            'Lakeflow uses CDC for incremental updates',
            'Ensure proper credentials are configured',
            'Monitor with system.lakeflow tables',
        ],
    },

    // ===== SILVER TIER: The Alchemist =====
    {
        id: 'quest_silver_001',
        name: 'Liquid Gold',
        description: 'Transform fragmented data into liquid gold using the power of Liquid Clustering—optimization without the complexity of partitions.',
        tier: 'silver',
        category: 'The Alchemist',
        difficulty: 'apprentice',
        xpReward: 550,
        sparkCost: 25,
        estimatedTime: '75 min',
        status: 'locked',
        prerequisites: ['quest_bronze_002'],
        technicalSkill: 'Liquid Clustering (No-partition optimization)',
        objectives: [
            { id: 'obj_1', description: 'Enable Liquid Clustering on a Delta table', completed: false, type: 'code' },
            { id: 'obj_2', description: 'Run OPTIMIZE with zero-config mode', completed: false, type: 'code' },
            { id: 'obj_3', description: 'Analyze performance improvements', completed: false, type: 'challenge' },
        ],
        bossDescription: '💎 THE FRAGMENTED VOID: Optimize a 1TB table suffering from "small file syndrome" using Zero-Config clustering.',
        codeTemplate: `-- Liquid Clustering Quest
-- Transform chaos into optimized brilliance

-- Enable Liquid Clustering on your table
ALTER TABLE silver.transactions
CLUSTER BY (customer_id, transaction_date);

-- Run OPTIMIZE to compact files
OPTIMIZE silver.transactions;

-- Verify the clustering
DESCRIBE DETAIL silver.transactions;`,
        validationHints: [
            'Liquid Clustering replaces traditional partitioning',
            'OPTIMIZE automatically handles file compaction',
            'Use CLUSTER BY with your most common filter columns',
        ],
    },
    {
        id: 'quest_silver_002',
        name: 'The DLT Spellbook',
        description: 'Master Delta Live Tables and the art of data quality expectations. Build pipelines that purify data and quarantine the corrupt.',
        tier: 'silver',
        category: 'The Alchemist',
        difficulty: 'master',
        xpReward: 750,
        sparkCost: 35,
        estimatedTime: '90 min',
        status: 'locked',
        prerequisites: ['quest_silver_001'],
        technicalSkill: 'Delta Live Tables (DLT) & Expectations',
        objectives: [
            { id: 'obj_1', description: 'Create a DLT streaming table', completed: false, type: 'code' },
            { id: 'obj_2', description: 'Define data quality expectations', completed: false, type: 'code' },
            { id: 'obj_3', description: 'Implement quarantine logic for bad records', completed: false, type: 'code' },
            { id: 'obj_4', description: 'Monitor pipeline health', completed: false, type: 'challenge' },
        ],
        bossDescription: '🛡️ THE QUALITY SHIELD: Build a pipeline that automatically quarantines toxic data while maintaining 99.9% throughput.',
        codeTemplate: `import dlt
from pyspark.sql.functions import *

# Streaming Bronze Table
@dlt.table(
  comment="Raw events from Auto Loader"
)
def bronze_events():
  return spark.readStream.format("cloudFiles")
    .option("cloudFiles.format", "json")
    .load("/mnt/landing/events")

# Silver Table with Expectations
@dlt.table(
  comment="Cleaned events with quality checks"
)
@dlt.expect_or_drop("valid_user_id", "user_id IS NOT NULL")
@dlt.expect_or_quarantine("valid_amount", "amount > 0")
def silver_events():
  return dlt.read_stream("bronze_events")
    .select("*")
    .withColumn("processed_at", current_timestamp())`,
        validationHints: [
            'Use @dlt.expect_or_drop to remove invalid records',
            'Use @dlt.expect_or_quarantine to save bad records for review',
            'Monitor expectations in the DLT pipeline UI',
        ],
    },

    // ===== GOLD TIER: The Prophet =====
    {
        id: 'quest_gold_001',
        name: 'The Mosaic Oracle',
        description: 'Awaken the power of Mosaic AI. Deploy a RAG-based agent that can answer questions using your Delta Lake as its knowledge base.',
        tier: 'gold',
        category: 'The Prophet',
        difficulty: 'master',
        xpReward: 1000,
        sparkCost: 45,
        estimatedTime: '120 min',
        status: 'locked',
        prerequisites: ['quest_silver_002'],
        technicalSkill: 'Mosaic AI & Model Serving',
        objectives: [
            { id: 'obj_1', description: 'Create a Vector Search index', completed: false, type: 'code' },
            { id: 'obj_2', description: 'Build a RAG chain with LangChain', completed: false, type: 'code' },
            { id: 'obj_3', description: 'Deploy to Model Serving endpoint', completed: false, type: 'code' },
            { id: 'obj_4', description: 'Test the AI agent responses', completed: false, type: 'challenge' },
        ],
        bossDescription: '🤖 THE AGENT\'S AWAKENING: Deploy a RAG-based AI Agent that answers business questions using your Delta Lake with 95% accuracy.',
        codeTemplate: `# Mosaic AI RAG Deployment
from databricks.vector_search.client import VectorSearchClient
from langchain.chains import RetrievalQA
import mlflow

# Initialize Vector Search
vsc = VectorSearchClient()

# Create embedding index on your Delta table
index = vsc.create_delta_sync_index(
  endpoint_name="vs-endpoint",
  source_table_name="gold.documents",
  index_name="gold.doc_embeddings",
  pipeline_type="TRIGGERED",
  primary_key="doc_id",
  embedding_source_column="content",
  embedding_model_endpoint_name="databricks-bge-large-en"
)

# Build RAG Chain
# Your code here...`,
        validationHints: [
            'Vector Search indexes enable semantic search over your data',
            'Use Databricks Foundation Models for embeddings',
            'MLflow tracks your model versions automatically',
        ],
    },
    {
        id: 'quest_gold_002',
        name: "Genie's Wish",
        description: 'Configure AI/BI Genie Spaces to answer natural language questions about your data with perfect accuracy.',
        tier: 'gold',
        category: 'The Prophet',
        difficulty: 'legend',
        xpReward: 1200,
        sparkCost: 50,
        estimatedTime: '90 min',
        status: 'locked',
        prerequisites: ['quest_gold_001'],
        technicalSkill: 'AI/BI Genie Spaces & Natural Language',
        objectives: [
            { id: 'obj_1', description: 'Create a Genie Space', completed: false, type: 'challenge' },
            { id: 'obj_2', description: 'Add curated datasets', completed: false, type: 'code' },
            { id: 'obj_3', description: 'Configure business glossary', completed: false, type: 'challenge' },
            { id: 'obj_4', description: 'Test natural language queries', completed: false, type: 'challenge' },
        ],
        bossDescription: '🧞 THE CEO\'S INQUIRY: Configure a Genie room to answer "What was our customer churn in Q3?" with 100% accuracy.',
        codeTemplate: `-- Genie Space Configuration
-- Prepare your data for natural language queries

-- Create business-ready views
CREATE OR REPLACE VIEW gold.customer_metrics AS
SELECT 
  DATE_TRUNC('quarter', churn_date) as quarter,
  COUNT(DISTINCT customer_id) as churned_customers,
  SUM(lifetime_value) as lost_revenue
FROM gold.customer_events
WHERE event_type = 'churn'
GROUP BY 1;

-- Add semantic descriptions
COMMENT ON TABLE gold.customer_metrics IS 
'Customer churn metrics by quarter. Use for churn analysis questions.';`,
        validationHints: [
            'Genie works best with well-documented tables',
            'Use COMMENT ON to add semantic context',
            'Business glossary terms improve accuracy',
        ],
    },

    // ===== PLATINUM TIER: The Architect =====
    {
        id: 'quest_platinum_001',
        name: 'The Unity Fortress',
        description: 'Architect an impenetrable fortress of data governance. Configure Unity Catalog with row and column level security that passes any audit.',
        tier: 'platinum',
        category: 'The Architect',
        difficulty: 'legend',
        xpReward: 1500,
        sparkCost: 60,
        estimatedTime: '150 min',
        status: 'locked',
        prerequisites: ['quest_gold_002'],
        technicalSkill: 'Unity Catalog & Row/Column Security',
        objectives: [
            { id: 'obj_1', description: 'Configure Unity Catalog metastore', completed: false, type: 'code' },
            { id: 'obj_2', description: 'Implement row-level security', completed: false, type: 'code' },
            { id: 'obj_3', description: 'Add column masking policies', completed: false, type: 'code' },
            { id: 'obj_4', description: 'Set up audit logging', completed: false, type: 'challenge' },
            { id: 'obj_5', description: 'Pass the compliance check', completed: false, type: 'challenge' },
        ],
        bossDescription: '🏰 THE GREAT AUDIT: Secure a multi-workspace environment and pass a mock compliance check with zero violations.',
        codeTemplate: `-- Unity Catalog Security Configuration
-- Build your fortress of governance

-- Create row-level security function
CREATE OR REPLACE FUNCTION main.security.region_filter()
RETURNS STRING
RETURN CASE 
  WHEN is_member('region_apac') THEN 'APAC'
  WHEN is_member('region_emea') THEN 'EMEA'  
  WHEN is_member('admin') THEN NULL -- See all
  ELSE 'NONE'
END;

-- Apply row filter to table
ALTER TABLE main.sales.transactions
SET ROW FILTER main.security.region_filter ON (region);

-- Create column mask for PII
CREATE OR REPLACE FUNCTION main.security.mask_email(email STRING)
RETURNS STRING
RETURN CASE 
  WHEN is_member('pii_viewers') THEN email
  ELSE CONCAT(LEFT(email, 2), '***@***', RIGHT(email, 4))
END;

-- Apply column mask
ALTER TABLE main.customers.profiles
ALTER COLUMN email SET MASK main.security.mask_email;`,
        validationHints: [
            'Row filters work with functions that evaluate at query time',
            'Column masks protect sensitive data from unauthorized viewers',
            'Audit logs are in system.access.audit table',
        ],
    },
];

// ============================================
// MEDALLION DATA
// ============================================
export const medallions: Medallion[] = [
    {
        tier: 'bronze',
        name: 'The Ingestor',
        title: 'Bronze Medallion',
        description: 'Master the art of data ingestion. From Auto Loader to Lakeflow, become the gatekeeper of the Lakehouse.',
        requiredXp: 0,
        icon: '🥉',
        color: '#cd7f32',
        glowClass: 'glow-bronze',
        quests: quests.filter(q => q.tier === 'bronze'),
        unlocked: true,
        progress: 50,
    },
    {
        tier: 'silver',
        name: 'The Alchemist',
        title: 'Silver Medallion',
        description: 'Transform raw data into refined insights. Master DLT, Liquid Clustering, and the magic of data quality.',
        requiredXp: 3000,
        icon: '🥈',
        color: '#c0c0c0',
        glowClass: 'glow-silver',
        quests: quests.filter(q => q.tier === 'silver'),
        unlocked: false,
        progress: 0,
    },
    {
        tier: 'gold',
        name: 'The Prophet',
        title: 'Gold Medallion',
        description: 'Unlock the power of AI. Deploy Mosaic AI, configure Genie Spaces, and become the oracle of insights.',
        requiredXp: 12000,
        icon: '🥇',
        color: '#ffd700',
        glowClass: 'glow-gold',
        quests: quests.filter(q => q.tier === 'gold'),
        unlocked: false,
        progress: 0,
    },
    {
        tier: 'platinum',
        name: 'The Architect',
        title: 'Platinum Medallion',
        description: 'Architect the ultimate Lakehouse. Master Unity Catalog, security, and become a Lakehouse Legend.',
        requiredXp: 40000,
        icon: '💎',
        color: '#b9f2ff',
        glowClass: 'glow-platinum',
        quests: quests.filter(q => q.tier === 'platinum'),
        unlocked: false,
        progress: 0,
    },
];

// ============================================
// CODE VALIDATION PATTERNS
// ============================================
export const validationPatterns: Record<string, RegExp[]> = {
    'quest_bronze_001': [
        /cloudFiles\.schemaEvolutionMode/i,
        /cloudFiles\.inferColumnTypes/i,
        /checkpointLocation/i,
        /format\s*\(\s*["']delta["']\s*\)/i,
    ],
    'quest_bronze_002': [
        /CREATE\s+(OR\s+REFRESH\s+)?STREAMING\s+TABLE/i,
        /cloud_files/i,
        /inferColumnTypes/i,
    ],
    'quest_silver_001': [
        /CLUSTER\s+BY/i,
        /OPTIMIZE/i,
        /ALTER\s+TABLE/i,
    ],
    'quest_silver_002': [
        /@dlt\.table/i,
        /@dlt\.expect/i,
        /dlt\.read_stream/i,
    ],
    'quest_gold_001': [
        /VectorSearchClient/i,
        /create_delta_sync_index|create_index/i,
        /embedding/i,
    ],
    'quest_gold_002': [
        /CREATE\s+(OR\s+REPLACE\s+)?VIEW/i,
        /COMMENT\s+ON/i,
        /DATE_TRUNC|quarter/i,
    ],
    'quest_platinum_001': [
        /ROW\s+FILTER/i,
        /SET\s+MASK/i,
        /is_member/i,
    ],
};

// ============================================
// HELPER FUNCTIONS
// ============================================
export function getQuestById(id: string): Quest | undefined {
    return quests.find(q => q.id === id);
}

export function getMedallionByTier(tier: MedallionTier): Medallion | undefined {
    return medallions.find(m => m.tier === tier);
}

export function getAvailableQuests(): Quest[] {
    return quests.filter(q => q.status === 'available' || q.status === 'in_progress');
}

export function validateCode(questId: string, code: string): { valid: boolean; matched: number; total: number } {
    const patterns = validationPatterns[questId] || [];
    if (patterns.length === 0) return { valid: true, matched: 0, total: 0 };

    const matched = patterns.filter(pattern => pattern.test(code)).length;
    return {
        valid: matched >= patterns.length * 0.7, // 70% match required
        matched,
        total: patterns.length,
    };
}
