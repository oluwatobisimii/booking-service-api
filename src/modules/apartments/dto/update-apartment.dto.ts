import { ApartmentType } from '../../../common/enums';

export class UpdateApartmentDto {
  name?: string;
  description?: string;
  shortDescription?: string;
  type?: ApartmentType;
  maxOccupancy?: number;
  bedrooms?: number;
  bathrooms?: number;
  area?: number;
  floor?: number;
  apartmentNumber?: string;
  pricePerNight?: number;
  pricePerWeek?: number;
  pricePerMonth?: number;
  securityDeposit?: number;
  extraGuestFee?: number;
  features?: string[];
  petsAllowed?: boolean;
  smokingAllowed?: boolean;
  partiesAllowed?: boolean;
  checkInTime?: string;
  checkOutTime?: string;
  isActive?: boolean;
  isAvailable?: boolean;
  priority?: number;
  address?: string;
  latitude?: number;
  longitude?: number;
}
