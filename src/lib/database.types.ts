
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "categories": {
                  Row: {
                    "color": number,"created_at": string,"event_id": string,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color": number,"created_at"?: string,"event_id": string,"id"?: string,"name": string
                  }
                  Update: {
                    "color"?: number,"created_at"?: string,"event_id"?: string,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "categories_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    }
                  ]
                },"event_members": {
                  Row: {
                    "created_at": string,"event_id": string,"participant_id": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"event_id": string,"participant_id": string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"event_id"?: string,"participant_id"?: string,"user_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "event_members_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "event_members_participant_id_event_id_fkey"
      columns: ["participant_id","event_id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["id","event_id"]
    }
                  ]
                },"events": {
                  Row: {
                    "created_at": string,"created_by": string | null,"emoji": string,"ends_on": string | null,"hue": number,"id": string,"name": string,"starts_on": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"emoji": string,"ends_on"?: string | null,"hue": number,"id"?: string,"name": string,"starts_on": string
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"emoji"?: string,"ends_on"?: string | null,"hue"?: number,"id"?: string,"name"?: string,"starts_on"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "events_created_by_fkey"
      columns: ["created_by","id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["id","event_id"]
    }
                  ]
                },"item_assignees": {
                  Row: {
                    "created_at": string,"event_id": string,"item_id": string,"participant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"event_id": string,"item_id": string,"participant_id": string
                  }
                  Update: {
                    "created_at"?: string,"event_id"?: string,"item_id"?: string,"participant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "item_assignees_item_id_event_id_fkey"
      columns: ["item_id","event_id"]
isOneToOne: false
      referencedRelation: "items"
      referencedColumns: ["id","event_id"]
    },{
      foreignKeyName: "item_assignees_participant_id_event_id_fkey"
      columns: ["participant_id","event_id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["id","event_id"]
    }
                  ]
                },"item_checks": {
                  Row: {
                    "checked_at": string,"event_id": string,"item_id": string,"participant_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "checked_at"?: string,"event_id": string,"item_id": string,"participant_id": string
                  }
                  Update: {
                    "checked_at"?: string,"event_id"?: string,"item_id"?: string,"participant_id"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "item_checks_item_id_participant_id_fkey"
      columns: ["item_id","participant_id"]
isOneToOne: true
      referencedRelation: "item_assignees"
      referencedColumns: ["item_id","participant_id"]
    },{
      foreignKeyName: "item_checks_participant_id_event_id_fkey"
      columns: ["participant_id","event_id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["id","event_id"]
    }
                  ]
                },"items": {
                  Row: {
                    "category_id": string | null,"created_at": string,"created_by": string,"event_id": string,"id": string,"note": string | null,"quantity": string | null,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id"?: string | null,"created_at"?: string,"created_by": string,"event_id": string,"id"?: string,"note"?: string | null,"quantity"?: string | null,"title": string
                  }
                  Update: {
                    "category_id"?: string | null,"created_at"?: string,"created_by"?: string,"event_id"?: string,"id"?: string,"note"?: string | null,"quantity"?: string | null,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "items_category_id_event_id_fkey"
      columns: ["category_id","event_id"]
isOneToOne: false
      referencedRelation: "categories"
      referencedColumns: ["id","event_id"]
    },{
      foreignKeyName: "items_created_by_event_id_fkey"
      columns: ["created_by","event_id"]
isOneToOne: false
      referencedRelation: "participants"
      referencedColumns: ["id","event_id"]
    },{
      foreignKeyName: "items_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    }
                  ]
                },"participants": {
                  Row: {
                    "color": number,"created_at": string,"event_id": string,"id": string,"name": string
                  }
                  ComputedFields: never
                  Insert: {
                    "color": number,"created_at"?: string,"event_id": string,"id"?: string,"name": string
                  }
                  Update: {
                    "color"?: number,"created_at"?: string,"event_id"?: string,"id"?: string,"name"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "participants_event_id_fkey"
      columns: ["event_id"]
isOneToOne: false
      referencedRelation: "events"
      referencedColumns: ["id"]
    }
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "add_item":
{ Args: { "p_category_id"?: string,"p_event_id": string,"p_note"?: string,"p_participant_ids": (string)[],"p_quantity"?: string,"p_title": string }; Returns: string
                           },
"claim_participant":
{ Args: { "p_event_id": string,"p_participant_id": string }; Returns: undefined
                           },
"create_event":
{ Args: { "p_categories": Json,"p_emoji": string,"p_ends_on"?: string,"p_hue": number,"p_name": string,"p_participant_name": string,"p_starts_on": string }; Returns: string
                           },
"get_event_invite":
{ Args: { "p_event_id": string }; Returns: Json
                           },
"join_event":
{ Args: { "p_event_id": string,"p_name": string }; Returns: string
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

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            
          }
        }
} as const
