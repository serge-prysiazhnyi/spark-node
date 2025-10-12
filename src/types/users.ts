export interface UserBody {
  name: string;
  email: string;
  password: string;
}

export interface UserData {
  name: string;
  email: string;
  password_hash: string;
}

export interface User {
  name: string;
  email: string;
  id: number;
}
