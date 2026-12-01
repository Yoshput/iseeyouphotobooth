export interface ChatProductContext {
  id: string;
  name: string;
  price: number;
  image?: string;
  slug?: string;
}

export interface ChatMessage {
  id: string;
  sender: "customer" | "cs";
  senderName: string;
  text: string;
  productContext?: ChatProductContext;
  createdAt: string;
  read: boolean;
}

export interface ChatSession {
  id: string;
  customerName: string;
  customerPhone?: string;
  currentPage?: string;
  unreadByCs: number;
  unreadByCustomer: number;
  archived?: boolean;
  createdAt: string;
  updatedAt: string;
  messages: ChatMessage[];
}
