export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          operationName?: string
          query?: string
          variables?: Json
          extensions?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      constants: {
        Row: {
          createdAt: string
          id: number
          name: string
          value: string
        }
        Insert: {
          createdAt?: string
          id?: number
          name: string
          value: string
        }
        Update: {
          createdAt?: string
          id?: number
          name?: string
          value?: string
        }
        Relationships: []
      }
      hscode: {
        Row: {
          code: string
          id: number
          keyword: string
          nameEn: string
          nameKr: string
        }
        Insert: {
          code: string
          id?: number
          keyword: string
          nameEn: string
          nameKr: string
        }
        Update: {
          code?: string
          id?: number
          keyword?: string
          nameEn?: string
          nameKr?: string
        }
        Relationships: []
      }
      margin: {
        Row: {
          id: number
          max: number
          min: number
          value: number
        }
        Insert: {
          id?: number
          max: number
          min: number
          value: number
        }
        Update: {
          id?: number
          max?: number
          min?: number
          value?: number
        }
        Relationships: []
      }
      naverProducts: {
        Row: {
          createdAt: string
          id: string
          productId: number | null
        }
        Insert: {
          createdAt?: string
          id: string
          productId?: number | null
        }
        Update: {
          createdAt?: string
          id?: string
          productId?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "naverProducts_productId_fkey"
            columns: ["productId"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          buyerContact: string
          buyerName: string
          createdAt: string
          customsNumber: string | null
          deliveryAddress: string
          deliveryMessage: string | null
          memo: string | null
          optionInfo: string | null
          orderDate: string | null
          orderNumber: string
          paymentDate: string | null
          postalCode: string
          productName: string
          productNumber: string
          productOrderNumber: string
          quantity: number
          recipientContact: string
          recipientName: string
          shippingBundleNumber: string
          status: Database["public"]["Enums"]["orderStatus"]
          totalOrderAmount: number
          totalShippingCost: number
          trackingNumber: string | null
          weight: number
        }
        Insert: {
          buyerContact: string
          buyerName: string
          createdAt?: string
          customsNumber?: string | null
          deliveryAddress: string
          deliveryMessage?: string | null
          memo?: string | null
          optionInfo?: string | null
          orderDate?: string | null
          orderNumber: string
          paymentDate?: string | null
          postalCode: string
          productName: string
          productNumber: string
          productOrderNumber: string
          quantity: number
          recipientContact: string
          recipientName: string
          shippingBundleNumber: string
          status?: Database["public"]["Enums"]["orderStatus"]
          totalOrderAmount: number
          totalShippingCost: number
          trackingNumber?: string | null
          weight?: number
        }
        Update: {
          buyerContact?: string
          buyerName?: string
          createdAt?: string
          customsNumber?: string | null
          deliveryAddress?: string
          deliveryMessage?: string | null
          memo?: string | null
          optionInfo?: string | null
          orderDate?: string | null
          orderNumber?: string
          paymentDate?: string | null
          postalCode?: string
          productName?: string
          productNumber?: string
          productOrderNumber?: string
          quantity?: number
          recipientContact?: string
          recipientName?: string
          shippingBundleNumber?: string
          status?: Database["public"]["Enums"]["orderStatus"]
          totalOrderAmount?: number
          totalShippingCost?: number
          trackingNumber?: string | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_productNumber_fkey"
            columns: ["productNumber"]
            isOneToOne: false
            referencedRelation: "naverProducts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_trackingNumber_fkey"
            columns: ["trackingNumber"]
            isOneToOne: false
            referencedRelation: "trackingNumbers"
            referencedColumns: ["trackingNumber"]
          },
        ]
      }
      orderSheetItems: {
        Row: {
          createdAt: string
          id: number
          index: number | null
          itemId: string
          sheetId: number
        }
        Insert: {
          createdAt?: string
          id?: number
          index?: number | null
          itemId: string
          sheetId: number
        }
        Update: {
          createdAt?: string
          id?: number
          index?: number | null
          itemId?: string
          sheetId?: number
        }
        Relationships: [
          {
            foreignKeyName: "orderSheetItems_itemId_fkey"
            columns: ["itemId"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["productOrderNumber"]
          },
          {
            foreignKeyName: "orderSheetItems_sheetId_fkey"
            columns: ["sheetId"]
            isOneToOne: false
            referencedRelation: "orderSheets"
            referencedColumns: ["id"]
          },
        ]
      }
      orderSheets: {
        Row: {
          createdAt: string
          id: number
        }
        Insert: {
          createdAt?: string
          id?: number
        }
        Update: {
          createdAt?: string
          id?: number
        }
        Relationships: []
      }
      products: {
        Row: {
          AsDescription: string
          AsPhone: string
          brand: string | null
          categoryCode: string | null
          createdAt: string
          deliveryCode: string
          deliveryExchangePrice: string
          deliveryOption: string
          deliveryPaymentType: string
          deliveryPrice: string | null
          deliveryReturnPrice: string
          deliveryType: string
          description: string | null
          id: number
          importCompany: string | null
          inventoryCount: string | null
          invoiceCode: string | null
          invoicePrice: string | null
          invoiceTitle: string | null
          mainImage: string
          naverPrice: string | null
          optionInventoryCount: string | null
          optionName: string | null
          optionStatus: string
          optionValues: string | null
          originCode: string
          originDescription: string
          originTitle: string
          originUrl: string
          price: string
          produceCompany: string | null
          sale: string | null
          shopUrl: string | null
          source: string
          status: string
          subImages: string | null
          tags: string | null
          taxStatus: string
          title: string | null
          uploaded: boolean
        }
        Insert: {
          AsDescription?: string
          AsPhone?: string
          brand?: string | null
          categoryCode?: string | null
          createdAt?: string
          deliveryCode?: string
          deliveryExchangePrice?: string
          deliveryOption?: string
          deliveryPaymentType?: string
          deliveryPrice?: string | null
          deliveryReturnPrice?: string
          deliveryType?: string
          description?: string | null
          id?: number
          importCompany?: string | null
          inventoryCount?: string | null
          invoiceCode?: string | null
          invoicePrice?: string | null
          invoiceTitle?: string | null
          mainImage: string
          naverPrice?: string | null
          optionInventoryCount?: string | null
          optionName?: string | null
          optionStatus?: string
          optionValues?: string | null
          originCode?: string
          originDescription: string
          originTitle: string
          originUrl: string
          price: string
          produceCompany?: string | null
          sale?: string | null
          shopUrl?: string | null
          source: string
          status?: string
          subImages?: string | null
          tags?: string | null
          taxStatus?: string
          title?: string | null
          uploaded?: boolean
        }
        Update: {
          AsDescription?: string
          AsPhone?: string
          brand?: string | null
          categoryCode?: string | null
          createdAt?: string
          deliveryCode?: string
          deliveryExchangePrice?: string
          deliveryOption?: string
          deliveryPaymentType?: string
          deliveryPrice?: string | null
          deliveryReturnPrice?: string
          deliveryType?: string
          description?: string | null
          id?: number
          importCompany?: string | null
          inventoryCount?: string | null
          invoiceCode?: string | null
          invoicePrice?: string | null
          invoiceTitle?: string | null
          mainImage?: string
          naverPrice?: string | null
          optionInventoryCount?: string | null
          optionName?: string | null
          optionStatus?: string
          optionValues?: string | null
          originCode?: string
          originDescription?: string
          originTitle?: string
          originUrl?: string
          price?: string
          produceCompany?: string | null
          sale?: string | null
          shopUrl?: string | null
          source?: string
          status?: string
          subImages?: string | null
          tags?: string | null
          taxStatus?: string
          title?: string | null
          uploaded?: boolean
        }
        Relationships: []
      }
      schedule: {
        Row: {
          createdAt: string
          date: string
          id: number
          name: string
          place: string
          url: string
        }
        Insert: {
          createdAt?: string
          date: string
          id?: number
          name: string
          place: string
          url: string
        }
        Update: {
          createdAt?: string
          date?: string
          id?: number
          name?: string
          place?: string
          url?: string
        }
        Relationships: []
      }
      trackingNumbers: {
        Row: {
          createdAt: string
          id: number
          trackingNumber: string
          used: boolean
        }
        Insert: {
          createdAt?: string
          id?: number
          trackingNumber: string
          used?: boolean
        }
        Update: {
          createdAt?: string
          id?: number
          trackingNumber?: string
          used?: boolean
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      orderStatus:
        | "orderReceived"
        | "orderProcessed"
        | "productArrived"
        | "packingComplete"
        | "shipmentCompleted"
        | "cancelled"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  storage: {
    Tables: {
      buckets: {
        Row: {
          allowed_mime_types: string[] | null
          avif_autodetection: boolean | null
          created_at: string | null
          file_size_limit: number | null
          id: string
          name: string
          owner: string | null
          owner_id: string | null
          public: boolean | null
          updated_at: string | null
        }
        Insert: {
          allowed_mime_types?: string[] | null
          avif_autodetection?: boolean | null
          created_at?: string | null
          file_size_limit?: number | null
          id: string
          name: string
          owner?: string | null
          owner_id?: string | null
          public?: boolean | null
          updated_at?: string | null
        }
        Update: {
          allowed_mime_types?: string[] | null
          avif_autodetection?: boolean | null
          created_at?: string | null
          file_size_limit?: number | null
          id?: string
          name?: string
          owner?: string | null
          owner_id?: string | null
          public?: boolean | null
          updated_at?: string | null
        }
        Relationships: []
      }
      migrations: {
        Row: {
          executed_at: string | null
          hash: string
          id: number
          name: string
        }
        Insert: {
          executed_at?: string | null
          hash: string
          id: number
          name: string
        }
        Update: {
          executed_at?: string | null
          hash?: string
          id?: number
          name?: string
        }
        Relationships: []
      }
      objects: {
        Row: {
          bucket_id: string | null
          created_at: string | null
          id: string
          last_accessed_at: string | null
          metadata: Json | null
          name: string | null
          owner: string | null
          owner_id: string | null
          path_tokens: string[] | null
          updated_at: string | null
          user_metadata: Json | null
          version: string | null
        }
        Insert: {
          bucket_id?: string | null
          created_at?: string | null
          id?: string
          last_accessed_at?: string | null
          metadata?: Json | null
          name?: string | null
          owner?: string | null
          owner_id?: string | null
          path_tokens?: string[] | null
          updated_at?: string | null
          user_metadata?: Json | null
          version?: string | null
        }
        Update: {
          bucket_id?: string | null
          created_at?: string | null
          id?: string
          last_accessed_at?: string | null
          metadata?: Json | null
          name?: string | null
          owner?: string | null
          owner_id?: string | null
          path_tokens?: string[] | null
          updated_at?: string | null
          user_metadata?: Json | null
          version?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "objects_bucketId_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
        ]
      }
      s3_multipart_uploads: {
        Row: {
          bucket_id: string
          created_at: string
          id: string
          in_progress_size: number
          key: string
          owner_id: string | null
          upload_signature: string
          user_metadata: Json | null
          version: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          id: string
          in_progress_size?: number
          key: string
          owner_id?: string | null
          upload_signature: string
          user_metadata?: Json | null
          version: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          id?: string
          in_progress_size?: number
          key?: string
          owner_id?: string | null
          upload_signature?: string
          user_metadata?: Json | null
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "s3_multipart_uploads_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
        ]
      }
      s3_multipart_uploads_parts: {
        Row: {
          bucket_id: string
          created_at: string
          etag: string
          id: string
          key: string
          owner_id: string | null
          part_number: number
          size: number
          upload_id: string
          version: string
        }
        Insert: {
          bucket_id: string
          created_at?: string
          etag: string
          id?: string
          key: string
          owner_id?: string | null
          part_number: number
          size?: number
          upload_id: string
          version: string
        }
        Update: {
          bucket_id?: string
          created_at?: string
          etag?: string
          id?: string
          key?: string
          owner_id?: string | null
          part_number?: number
          size?: number
          upload_id?: string
          version?: string
        }
        Relationships: [
          {
            foreignKeyName: "s3_multipart_uploads_parts_bucket_id_fkey"
            columns: ["bucket_id"]
            isOneToOne: false
            referencedRelation: "buckets"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "s3_multipart_uploads_parts_upload_id_fkey"
            columns: ["upload_id"]
            isOneToOne: false
            referencedRelation: "s3_multipart_uploads"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_insert_object: {
        Args: {
          bucketid: string
          name: string
          owner: string
          metadata: Json
        }
        Returns: undefined
      }
      extension: {
        Args: {
          name: string
        }
        Returns: string
      }
      filename: {
        Args: {
          name: string
        }
        Returns: string
      }
      foldername: {
        Args: {
          name: string
        }
        Returns: string[]
      }
      get_size_by_bucket: {
        Args: Record<PropertyKey, never>
        Returns: {
          size: number
          bucket_id: string
        }[]
      }
      list_multipart_uploads_with_delimiter: {
        Args: {
          bucket_id: string
          prefix_param: string
          delimiter_param: string
          max_keys?: number
          next_key_token?: string
          next_upload_token?: string
        }
        Returns: {
          key: string
          id: string
          created_at: string
        }[]
      }
      list_objects_with_delimiter: {
        Args: {
          bucket_id: string
          prefix_param: string
          delimiter_param: string
          max_keys?: number
          start_after?: string
          next_token?: string
        }
        Returns: {
          name: string
          id: string
          metadata: Json
          updated_at: string
        }[]
      }
      operation: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      search: {
        Args: {
          prefix: string
          bucketname: string
          limits?: number
          levels?: number
          offsets?: number
          search?: string
          sortcolumn?: string
          sortorder?: string
        }
        Returns: {
          name: string
          id: string
          updated_at: string
          created_at: string
          last_accessed_at: string
          metadata: Json
        }[]
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type PublicSchema = Database[Extract<keyof Database, "public">]

export type Tables<
  PublicTableNameOrOptions extends
    | keyof (PublicSchema["Tables"] & PublicSchema["Views"])
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
        Database[PublicTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? (Database[PublicTableNameOrOptions["schema"]]["Tables"] &
      Database[PublicTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : PublicTableNameOrOptions extends keyof (PublicSchema["Tables"] &
        PublicSchema["Views"])
    ? (PublicSchema["Tables"] &
        PublicSchema["Views"])[PublicTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  PublicTableNameOrOptions extends
    | keyof PublicSchema["Tables"]
    | { schema: keyof Database },
  TableName extends PublicTableNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = PublicTableNameOrOptions extends { schema: keyof Database }
  ? Database[PublicTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : PublicTableNameOrOptions extends keyof PublicSchema["Tables"]
    ? PublicSchema["Tables"][PublicTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  PublicEnumNameOrOptions extends
    | keyof PublicSchema["Enums"]
    | { schema: keyof Database },
  EnumName extends PublicEnumNameOrOptions extends { schema: keyof Database }
    ? keyof Database[PublicEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = PublicEnumNameOrOptions extends { schema: keyof Database }
  ? Database[PublicEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : PublicEnumNameOrOptions extends keyof PublicSchema["Enums"]
    ? PublicSchema["Enums"][PublicEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof PublicSchema["CompositeTypes"]
    | { schema: keyof Database },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof Database
  }
    ? keyof Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends { schema: keyof Database }
  ? Database[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof PublicSchema["CompositeTypes"]
    ? PublicSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never
