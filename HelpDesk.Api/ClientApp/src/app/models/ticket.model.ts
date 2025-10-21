export interface Ticket {
    ticketID?: string;
    title: string;
    description: string;
    status: string;
    priority: string;
    userID: string;
    assetID: string;
    createdDate?: Date;  
    lastUpdatedDate?: Date;  
  }

  export interface CreateTicketDto {
    userID: string;
    assetID: string;
    title: string;
    description: string;
    priority: string;
    status: string;
  }
  
  export interface Asset {
    assetID?: string;  
    assetName: string;
    assetType: string;
    description?: string; 
  }
  
  export interface User {
    userID: string;
    fullName: string;
    email: string;
  }