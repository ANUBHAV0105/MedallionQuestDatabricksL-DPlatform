"""
Seed data for Medallion Quest
Contains all quests and medallions from the syllabus
"""

MEDALLIONS = [
    {
        "tier": "bronze",
        "name": "The Ingestor",
        "title": "Bronze Medallion",
        "description": "Master the art of data ingestion. From Auto Loader to Lakeflow, become the gatekeeper of the Lakehouse.",
        "required_xp": 0,
        "icon": "🥉",
        "color": "#cd7f32",
    },
    {
        "tier": "silver",
        "name": "The Alchemist",
        "title": "Silver Medallion",
        "description": "Transform raw data into refined insights. Master DLT, Liquid Clustering, and the magic of data quality.",
        "required_xp": 3000,
        "icon": "🥈",
        "color": "#c0c0c0",
    },
    {
        "tier": "gold",
        "name": "The Prophet",
        "title": "Gold Medallion",
        "description": "Unlock the power of AI. Deploy Mosaic AI, configure Genie Spaces, and become the oracle of insights.",
        "required_xp": 12000,
        "icon": "🥇",
        "color": "#ffd700",
    },
    {
        "tier": "platinum",
        "name": "The Architect",
        "title": "Platinum Medallion",
        "description": "Architect the ultimate Lakehouse. Master Unity Catalog, security, and become a Lakehouse Legend.",
        "required_xp": 40000,
        "icon": "💎",
        "color": "#b9f2ff",
    },
]

QUESTS = [
    # ===== BRONZE TIER =====
    {
        "quest_id": "quest_bronze_001",
        "name": "The Auto-Loader Ritual",
        "description": "Master the ancient art of schema evolution and Auto Loader. Ingest data that shifts and transforms, yet never breaks your pipeline.",
        "tier": "bronze",
        "category": "The Ingestor",
        "difficulty": "initiate",
        "xp_reward": 350,
        "spark_cost": 15,
        "estimated_time": "45 min",
        "technical_skill": "Schema Evolution & Auto Loader",
        "prerequisites": [],
        "objectives": [
            {"id": "obj_1", "description": "Configure Auto Loader with schema hints", "completed": False, "type": "code"},
            {"id": "obj_2", "description": "Handle schema evolution scenarios", "completed": False, "type": "code"},
            {"id": "obj_3", "description": "Process streaming files to Delta", "completed": False, "type": "code"},
        ],
        "boss_description": "🌪️ THE FILE STORM: Ingest 10,000 chaotic JSON files with varying schemas without a single failure.",
        "code_template": '''# Auto Loader Configuration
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
  .start("/mnt/bronze/events")''',
        "validation_hints": [
            "Use cloudFiles.schemaEvolutionMode for automatic schema handling",
            "Consider cloudFiles.inferColumnTypes for better type inference",
            "Don't forget checkpointLocation for streaming reliability",
        ],
        "validation_patterns": [
            r"cloudFiles\.schemaEvolutionMode",
            r"cloudFiles\.inferColumnTypes",
            r"checkpointLocation",
            r"format\s*\(\s*[\"']delta[\"']\s*\)",
        ],
    },
    {
        "quest_id": "quest_bronze_002",
        "name": "Lakeflow Legacy",
        "description": "Harness the power of Lakeflow Connect to bridge the gap between legacy databases and the modern Lakehouse.",
        "tier": "bronze",
        "category": "The Ingestor",
        "difficulty": "apprentice",
        "xp_reward": 450,
        "spark_cost": 20,
        "estimated_time": "60 min",
        "technical_skill": "Lakeflow Connect (Native SQL/SaaS ingest)",
        "prerequisites": ["quest_bronze_001"],
        "objectives": [
            {"id": "obj_1", "description": "Set up Lakeflow connection to Postgres", "completed": False, "type": "code"},
            {"id": "obj_2", "description": "Configure incremental sync", "completed": False, "type": "code"},
            {"id": "obj_3", "description": "Validate data in Delta tables", "completed": False, "type": "challenge"},
        ],
        "boss_description": "⚡ THE ORACLE'S CONNECTION: Sync a live Postgres database to Delta in under 60 seconds.",
        "code_template": '''# Lakeflow Connect Configuration
# Your quest: Establish a lightning-fast connection

CREATE OR REFRESH STREAMING TABLE bronze_customers
AS SELECT * FROM cloud_files(
  's3://your-bucket/postgres-cdc/',
  'json',
  map('cloudFiles.inferColumnTypes', 'true')
);

-- Configure the ingestion pipeline''',
        "validation_hints": [
            "Lakeflow uses CDC for incremental updates",
            "Ensure proper credentials are configured",
            "Monitor with system.lakeflow tables",
        ],
        "validation_patterns": [
            r"CREATE\s+(OR\s+REFRESH\s+)?STREAMING\s+TABLE",
            r"cloud_files",
            r"inferColumnTypes",
        ],
    },
    
    # ===== SILVER TIER =====
    {
        "quest_id": "quest_silver_001",
        "name": "Liquid Gold",
        "description": "Transform fragmented data into liquid gold using the power of Liquid Clustering—optimization without the complexity of partitions.",
        "tier": "silver",
        "category": "The Alchemist",
        "difficulty": "apprentice",
        "xp_reward": 550,
        "spark_cost": 25,
        "estimated_time": "75 min",
        "technical_skill": "Liquid Clustering (No-partition optimization)",
        "prerequisites": ["quest_bronze_002"],
        "objectives": [
            {"id": "obj_1", "description": "Enable Liquid Clustering on a Delta table", "completed": False, "type": "code"},
            {"id": "obj_2", "description": "Run OPTIMIZE with zero-config mode", "completed": False, "type": "code"},
            {"id": "obj_3", "description": "Analyze performance improvements", "completed": False, "type": "challenge"},
        ],
        "boss_description": '💎 THE FRAGMENTED VOID: Optimize a 1TB table suffering from "small file syndrome" using Zero-Config clustering.',
        "code_template": '''-- Liquid Clustering Quest
-- Transform chaos into optimized brilliance

-- Enable Liquid Clustering on your table
ALTER TABLE silver.transactions
CLUSTER BY (customer_id, transaction_date);

-- Run OPTIMIZE to compact files
OPTIMIZE silver.transactions;

-- Verify the clustering
DESCRIBE DETAIL silver.transactions;''',
        "validation_hints": [
            "Liquid Clustering replaces traditional partitioning",
            "OPTIMIZE automatically handles file compaction",
            "Use CLUSTER BY with your most common filter columns",
        ],
        "validation_patterns": [
            r"CLUSTER\s+BY",
            r"OPTIMIZE",
            r"ALTER\s+TABLE",
        ],
    },
    {
        "quest_id": "quest_silver_002",
        "name": "The DLT Spellbook",
        "description": "Master Delta Live Tables and the art of data quality expectations. Build pipelines that purify data and quarantine the corrupt.",
        "tier": "silver",
        "category": "The Alchemist",
        "difficulty": "master",
        "xp_reward": 750,
        "spark_cost": 35,
        "estimated_time": "90 min",
        "technical_skill": "Delta Live Tables (DLT) & Expectations",
        "prerequisites": ["quest_silver_001"],
        "objectives": [
            {"id": "obj_1", "description": "Create a DLT streaming table", "completed": False, "type": "code"},
            {"id": "obj_2", "description": "Define data quality expectations", "completed": False, "type": "code"},
            {"id": "obj_3", "description": "Implement quarantine logic for bad records", "completed": False, "type": "code"},
            {"id": "obj_4", "description": "Monitor pipeline health", "completed": False, "type": "challenge"},
        ],
        "boss_description": "🛡️ THE QUALITY SHIELD: Build a pipeline that automatically quarantines toxic data while maintaining 99.9% throughput.",
        "code_template": '''import dlt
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
    .withColumn("processed_at", current_timestamp())''',
        "validation_hints": [
            "Use @dlt.expect_or_drop to remove invalid records",
            "Use @dlt.expect_or_quarantine to save bad records for review",
            "Monitor expectations in the DLT pipeline UI",
        ],
        "validation_patterns": [
            r"@dlt\.table",
            r"@dlt\.expect",
            r"dlt\.read_stream",
        ],
    },
    
    # ===== GOLD TIER =====
    {
        "quest_id": "quest_gold_001",
        "name": "The Mosaic Oracle",
        "description": "Awaken the power of Mosaic AI. Deploy a RAG-based agent that can answer questions using your Delta Lake as its knowledge base.",
        "tier": "gold",
        "category": "The Prophet",
        "difficulty": "master",
        "xp_reward": 1000,
        "spark_cost": 45,
        "estimated_time": "120 min",
        "technical_skill": "Mosaic AI & Model Serving",
        "prerequisites": ["quest_silver_002"],
        "objectives": [
            {"id": "obj_1", "description": "Create a Vector Search index", "completed": False, "type": "code"},
            {"id": "obj_2", "description": "Build a RAG chain with LangChain", "completed": False, "type": "code"},
            {"id": "obj_3", "description": "Deploy to Model Serving endpoint", "completed": False, "type": "code"},
            {"id": "obj_4", "description": "Test the AI agent responses", "completed": False, "type": "challenge"},
        ],
        "boss_description": "🤖 THE AGENT'S AWAKENING: Deploy a RAG-based AI Agent that answers business questions using your Delta Lake with 95% accuracy.",
        "code_template": '''# Mosaic AI RAG Deployment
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
# Your code here...''',
        "validation_hints": [
            "Vector Search indexes enable semantic search over your data",
            "Use Databricks Foundation Models for embeddings",
            "MLflow tracks your model versions automatically",
        ],
        "validation_patterns": [
            r"VectorSearchClient",
            r"create_delta_sync_index|create_index",
            r"embedding",
        ],
    },
    {
        "quest_id": "quest_gold_002",
        "name": "Genie's Wish",
        "description": "Configure AI/BI Genie Spaces to answer natural language questions about your data with perfect accuracy.",
        "tier": "gold",
        "category": "The Prophet",
        "difficulty": "legend",
        "xp_reward": 1200,
        "spark_cost": 50,
        "estimated_time": "90 min",
        "technical_skill": "AI/BI Genie Spaces & Natural Language",
        "prerequisites": ["quest_gold_001"],
        "objectives": [
            {"id": "obj_1", "description": "Create a Genie Space", "completed": False, "type": "challenge"},
            {"id": "obj_2", "description": "Add curated datasets", "completed": False, "type": "code"},
            {"id": "obj_3", "description": "Configure business glossary", "completed": False, "type": "challenge"},
            {"id": "obj_4", "description": "Test natural language queries", "completed": False, "type": "challenge"},
        ],
        "boss_description": '🧞 THE CEO\'S INQUIRY: Configure a Genie room to answer "What was our customer churn in Q3?" with 100% accuracy.',
        "code_template": '''-- Genie Space Configuration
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
'Customer churn metrics by quarter. Use for churn analysis questions.';''',
        "validation_hints": [
            "Genie works best with well-documented tables",
            "Use COMMENT ON to add semantic context",
            "Business glossary terms improve accuracy",
        ],
        "validation_patterns": [
            r"CREATE\s+(OR\s+REPLACE\s+)?VIEW",
            r"COMMENT\s+ON",
            r"DATE_TRUNC|quarter",
        ],
    },
    
    # ===== PLATINUM TIER =====
    {
        "quest_id": "quest_platinum_001",
        "name": "The Unity Fortress",
        "description": "Architect an impenetrable fortress of data governance. Configure Unity Catalog with row and column level security that passes any audit.",
        "tier": "platinum",
        "category": "The Architect",
        "difficulty": "legend",
        "xp_reward": 1500,
        "spark_cost": 60,
        "estimated_time": "150 min",
        "technical_skill": "Unity Catalog & Row/Column Security",
        "prerequisites": ["quest_gold_002"],
        "objectives": [
            {"id": "obj_1", "description": "Configure Unity Catalog metastore", "completed": False, "type": "code"},
            {"id": "obj_2", "description": "Implement row-level security", "completed": False, "type": "code"},
            {"id": "obj_3", "description": "Add column masking policies", "completed": False, "type": "code"},
            {"id": "obj_4", "description": "Set up audit logging", "completed": False, "type": "challenge"},
            {"id": "obj_5", "description": "Pass the compliance check", "completed": False, "type": "challenge"},
        ],
        "boss_description": "🏰 THE GREAT AUDIT: Secure a multi-workspace environment and pass a mock compliance check with zero violations.",
        "code_template": '''-- Unity Catalog Security Configuration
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
ALTER COLUMN email SET MASK main.security.mask_email;''',
        "validation_hints": [
            "Row filters work with functions that evaluate at query time",
            "Column masks protect sensitive data from unauthorized viewers",
            "Audit logs are in system.access.audit table",
        ],
        "validation_patterns": [
            r"ROW\s+FILTER",
            r"SET\s+MASK",
            r"is_member",
        ],
    },
]

# Rank titles by level
RANK_TITLES = {
    1: "Data Novice",
    2: "Spark Initiate",
    3: "Cloud Fetcher",
    4: "Stream Apprentice",
    5: "Pipeline Builder",
    6: "Delta Refiner",
    7: "Schema Artisan",
    8: "Catalog Keeper",
    9: "Insight Seeker",
    10: "AI Practitioner",
    11: "Model Architect",
    12: "Vector Voyager",
    13: "Governance Guardian",
    14: "Security Sentinel",
    15: "Cost Commander",
    16: "Lakehouse Legend",
}

# XP thresholds per level
XP_LEVELS = [0, 500, 1500, 3000, 5000, 8000, 12000, 17000, 23000, 30000, 40000, 52000, 65000, 80000, 100000, 125000]
