export interface CreateUserInterface {
  name: string;
  email: string;
  password: string;
}
export interface CreateUserResponse {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}
