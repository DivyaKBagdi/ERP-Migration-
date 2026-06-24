import { ERPEntity } from '../types';

export const ERP_PRESETS: Record<string, ERPEntity[]> = {
  oracle: [
    {
      tableName: 'AP_INVOICES_ALL',
      description: 'Accounts Payable Invoice Header records storing payment terms and summary balances.',
      columns: [
        {
          sourceField: 'INVOICE_ID',
          sourceType: 'NUMBER(15)',
          targetField: 'invoice_id',
          targetType: 'bigint',
          isPrimaryKey: true,
          isNullable: false,
          mappingRule: 'Direct bigint conversion; sequence generator mapping required.'
        },
        {
          sourceField: 'INVOICE_NUM',
          sourceType: 'VARCHAR2(50)',
          targetField: 'invoice_num',
          targetType: 'varchar(50)',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Direct varchar transfer.'
        },
        {
          sourceField: 'INVOICE_DATE',
          sourceType: 'DATE',
          targetField: 'invoice_date',
          targetType: 'date',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Truncate legacy timestamp portion to stay as Date type.'
        },
        {
          sourceField: 'INVOICE_AMOUNT',
          sourceType: 'NUMBER(15, 2)',
          targetField: 'invoice_amount',
          targetType: 'numeric(15,2)',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Mapped to high-precision numeric type to prevent rounding issues.'
        },
        {
          sourceField: 'VENDOR_ID',
          sourceType: 'NUMBER(15)',
          targetField: 'vendor_id',
          targetType: 'bigint',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Foreign key lookup to ap_vendors(vendor_id).'
        },
        {
          sourceField: 'CREATION_DATE',
          sourceType: 'TIMESTAMP',
          targetField: 'created_at',
          targetType: 'timestamp with time zone',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Default to transaction timestamp.'
        }
      ],
      constraints: [
        'Constraint PK_AP_INVOICES Primary Key (INVOICE_ID)',
        'Foreign Key (VENDOR_ID) references AP_VENDORS_ALL(VENDOR_ID)'
      ],
      estimatedRows: 425000
    },
    {
      tableName: 'GL_JE_LINES',
      description: 'General Ledger Journal Entry line item details representing physical postings.',
      columns: [
        {
          sourceField: 'JE_HEADER_ID',
          sourceType: 'NUMBER(15)',
          targetField: 'je_header_id',
          targetType: 'bigint',
          isPrimaryKey: true,
          isNullable: false,
          mappingRule: 'Composite Key - Part 1.'
        },
        {
          sourceField: 'JE_LINE_NUM',
          sourceType: 'NUMBER(15)',
          targetField: 'je_line_num',
          targetType: 'integer',
          isPrimaryKey: true,
          isNullable: false,
          mappingRule: 'Composite Key - Part 2.'
        },
        {
          sourceField: 'CODE_COMBINATION_ID',
          sourceType: 'NUMBER(15)',
          targetField: 'code_combination_id',
          targetType: 'bigint',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'COA account segments mapping lookup.'
        },
        {
          sourceField: 'ACCOUNTED_DR',
          sourceType: 'NUMBER(15, 2)',
          targetField: 'accounted_dr',
          targetType: 'numeric(15,2)',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Debit balance matching constraint.'
        },
        {
          sourceField: 'ACCOUNTED_CR',
          sourceType: 'NUMBER(15, 2)',
          targetField: 'accounted_cr',
          targetType: 'numeric(15,2)',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Credit balance matching constraint.'
        },
        {
          sourceField: 'DESCRIPTION',
          sourceType: 'CLOB',
          targetField: 'description',
          targetType: 'text',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Converted to Postgres standard unlimited TEXT field.'
        }
      ],
      constraints: [
        'Constraint PK_GL_JE_LINES Primary Key (JE_HEADER_ID, JE_LINE_NUM)'
      ],
      estimatedRows: 1850000
    }
  ],
  sap_abap: [
    {
      tableName: 'KNA1',
      description: 'SAP Customer Master General Data containing official legal addresses & credit details.',
      columns: [
        {
          sourceField: 'KUNNR',
          sourceType: 'CHAR(10)',
          targetField: 'customer_id',
          targetType: 'varchar(10)',
          isPrimaryKey: true,
          isNullable: false,
          mappingRule: 'Convert to character alphanumeric-string with leading zeroes intact.'
        },
        {
          sourceField: 'LAND1',
          sourceType: 'CHAR(3)',
          targetField: 'country_code',
          targetType: 'varchar(3)',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Country ISO-3 conversion rule.'
        },
        {
          sourceField: 'NAME1',
          sourceType: 'VARCHAR(40)',
          targetField: 'legal_name',
          targetType: 'varchar(80)',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Expanded column width to prevent Unicode overflow truncation.'
        },
        {
          sourceField: 'ORT01',
          sourceType: 'VARCHAR(35)',
          targetField: 'city_name',
          targetType: 'varchar(60)',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Cleaned uppercase format.'
        },
        {
          sourceField: 'PSTLZ',
          sourceType: 'VARCHAR(10)',
          targetField: 'postal_code',
          targetType: 'varchar(20)',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Strip internal hyphens for target consistency.'
        },
        {
          sourceField: 'ERDAT',
          sourceType: 'NUMC(8)',
          targetField: 'created_date',
          targetType: 'date',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Convert SAP YYYYMMDD string format into real SQL Date.'
        }
      ],
      constraints: [
        'Constraint PK_KNA1 Primary Key (KUNNR)'
      ],
      estimatedRows: 124000
    },
    {
      tableName: 'MARA',
      description: 'SAP General Material Data listing stock keeping unit specifications and metrics.',
      columns: [
        {
          sourceField: 'MATNR',
          sourceType: 'CHAR(18)',
          targetField: 'material_sku',
          targetType: 'varchar(18)',
          isPrimaryKey: true,
          isNullable: false,
          mappingRule: 'Strip SAP padding if required by corporate policy.'
        },
        {
          sourceField: 'MTART',
          sourceType: 'CHAR(4)',
          targetField: 'material_type',
          targetType: 'varchar(4)',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Direct lookup check against target material_types.'
        },
        {
          sourceField: 'MEINS',
          sourceType: 'UNIT(3)',
          targetField: 'base_unit_of_measure',
          targetType: 'varchar(3)',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Standard ISO UOM conversion table check.'
        },
        {
          sourceField: 'NTGEW',
          sourceType: 'QUAN(13, 3)',
          targetField: 'net_weight',
          targetType: 'numeric(13,3)',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Double floating value casting.'
        },
        {
          sourceField: 'GEWEI',
          sourceType: 'UNIT(3)',
          targetField: 'weight_unit',
          targetType: 'varchar(3)',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Normalized lookup matching.'
        }
      ],
      constraints: [
        'Constraint PK_MARA Primary Key (MATNR)'
      ],
      estimatedRows: 580000
    }
  ],
  ms_sql: [
    {
      tableName: 'SalesOrderHeader',
      description: 'Microsoft Dynamics Sales Order records documenting transactions and statuses.',
      columns: [
        {
          sourceField: 'SalesOrderID',
          sourceType: 'INT IDENTITY(1,1)',
          targetField: 'sales_order_id',
          targetType: 'integer',
          isPrimaryKey: true,
          isNullable: false,
          mappingRule: 'Mapped to generated-always identity sequence.'
        },
        {
          sourceField: 'RevisionNumber',
          sourceType: 'TINYINT',
          targetField: 'revision_number',
          targetType: 'smallint',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Converted to smallint as smallint handles legacy tinyint smoothly.'
        },
        {
          sourceField: 'OrderDate',
          sourceType: 'DATETIME',
          targetField: 'order_timestamp',
          targetType: 'timestamp without time zone',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Full timestamp mapping with timezone translation rules.'
        },
        {
          sourceField: 'SubTotal',
          sourceType: 'MONEY',
          targetField: 'sub_total',
          targetType: 'numeric(19,4)',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Avoid Float to preserve currency precision.'
        },
        {
          sourceField: 'Rowguid',
          sourceType: 'UNIQUEIDENTIFIER',
          targetField: 'row_guid',
          targetType: 'uuid',
          isPrimaryKey: false,
          isNullable: false,
          mappingRule: 'Direct conversion to native uuid type.'
        },
        {
          sourceField: 'ModifiedDate',
          sourceType: 'DATETIME',
          targetField: 'updated_at',
          targetType: 'timestamp without time zone',
          isPrimaryKey: false,
          isNullable: true,
          mappingRule: 'Updated dynamically on change trigger.'
        }
      ],
      constraints: [
        'Constraint PK_SalesOrderHeader Primary Key (SalesOrderID)'
      ],
      estimatedRows: 89000
    }
  ]
};
