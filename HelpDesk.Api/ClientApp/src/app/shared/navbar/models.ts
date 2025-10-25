export interface User {
  userID: string;
  fullName: string;
  email: string;

  isActive?: boolean;           
}

export interface CreateUpdateUserDto {
  fullName: string;
  email: string;
}

export interface Asset {
  assetID: string;
  assetType: string;
  assetName: string;
  description?: string;

  isActive?: boolean;           
}

export interface CreateUpdateAssetDto {
  assetName: string;
  assetType: string;
  status?: string; // backend DTO allows "Status", default "Active"
}

export interface Ticket {
  ticketID: string;
  userID?: string;
  assetID?: string;
  title: string;
  description?: string;
  priority: 'Low' | 'Medium' | 'High' | string;
  status: string;
  createdDate?: string;      // ⟵ add this
  lastUpdatedDate?: string;  // ⟵ and this
  user?: { userID: string; fullName: string; email: string };   // if included by API
  asset?: { assetID: string; assetName: string; assetType: string; description?: string };
}


export interface TicketDto {
  userID?: string | null;
  assetID?: string | null;
  title: string;
  description?: string | null;
  priority: string;
  status: string;
}
