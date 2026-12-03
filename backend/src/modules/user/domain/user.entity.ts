export type LegalIdType = 'CC' | 'CE' | 'NIT' | 'TI' | 'PP';

export class User {
  id!: string;
  fullName!: string;
  email!: string;
  phoneNumber!: string;
  legalId!: string;
  legalIdType!: LegalIdType;
  createdAt!: Date;
  updatedAt!: Date;
}
