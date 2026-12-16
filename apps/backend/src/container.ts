import { prisma } from "@aurora/database";
import { AdminHandler, adminHandler } from "./handler/admin.handler";
import { AiHandler, aiHandler } from "./handler/ai.handler";
import { BookingHandler, bookingHandler } from "./handler/booking.handler";
import { HealthHandler, healthHandler } from "./handler/health.handler";
import type { IAdminHandler } from "./handler/IAdminHandler";
import type { IAiHandler } from "./handler/IAiHandler";
import type { IBookingHandler } from "./handler/IBookingHandler";
import type { IHealthHandler } from "./handler/IHealthHandler";
import type { IPaymentHandler } from "./handler/IPaymentHandler";
import type { IProfileHandler } from "./handler/IProfileHandler";
import type { ISpaceHandler } from "./handler/ISpaceHandler";
import type { IVendorApplicationHandler } from "./handler/IVendorApplicationHandler";
import type { IVendorHandler } from "./handler/IVendorHandler";
import type { IWhatsAppHandler } from "./handler/IWhatsAppHandler";
import { PaymentHandler, paymentHandler } from "./handler/payment.handler";
import { ProfileHandler, profileHandler } from "./handler/profile.handler";
import { SpaceHandler, spaceHandler } from "./handler/space.handler";
import { VendorHandler, vendorHandler } from "./handler/vendor.handler";
import {
  VendorApplicationHandler,
  vendorApplicationHandler,
} from "./handler/vendorApplication.handler";
import { WhatsAppHandler, whatsappHandler } from "./handler/whatsapp.handler";
import { AdminRepository, adminRepository } from "./repository/admin.repository";
import { AiRepository, aiRepository } from "./repository/ai.repository";
import {
  BookingRepository,
  bookingRepository,
} from "./repository/booking.repository";
import type { IAdminRepository } from "./repository/IAdminRepository";
import type { IAiRepository } from "./repository/IAiRepository";
import type { IBookingRepository } from "./repository/IBookingRepository";
import type { IPaymentRepository } from "./repository/IPaymentRepository";
import type { IProfileRepository } from "./repository/IProfileRepository";
import type { ISpaceRepository } from "./repository/ISpaceRepository";
import type { IVendorApplicationRepository } from "./repository/IVendorApplicationRepository";
import type { IVendorRepository } from "./repository/IVendorRepository";
import type { IWhatsAppRepository } from "./repository/IWhatsAppRepository";
import {
  PaymentRepository,
  paymentRepository,
} from "./repository/payment.repository";
import {
  ProfileRepository,
  profileRepository,
} from "./repository/profile.repository";
import { SpaceRepository, spaceRepository } from "./repository/space.repository";
import {
  VendorRepository,
  vendorRepository,
} from "./repository/vendor.repository";
import {
  VendorApplicationRepository,
  vendorApplicationRepository,
} from "./repository/vendorApplication.repository";
import {
  WhatsAppRepository,
  whatsappRepository,
} from "./repository/whatsapp.repository";
import { AdminService, adminService } from "./service/admin.service";
import { AiService, aiService } from "./service/ai/ai.service";
import type { IAiService } from "./service/ai/IAiService";
import { BookingService, bookingService } from "./service/booking.service";
import { EmailService, emailService } from "./service/email.service";
import type { IAdminService } from "./service/IAdminService";
import type { IBookingService } from "./service/IBookingService";
import type { IEmailService } from "./service/IEmailService";
import type { IPaymentService } from "./service/IPaymentService";
import type { IProfileService } from "./service/IProfileService";
import type { ISpaceService } from "./service/ISpaceService";
import type { IStorageService } from "./service/IStorageService";
import type { IVendorApplicationService } from "./service/IVendorApplicationService";
import type { IVendorService } from "./service/IVendorService";
import { PaymentService, paymentService } from "./service/payment.service";
import { ProfileService, profileService } from "./service/profile.service";
import { SpaceService, spaceService } from "./service/space.service";
import { StorageService, storageService } from "./service/storage.service";
import { VendorService, vendorService } from "./service/vendor.service";
import {
  VendorApplicationService,
  vendorApplicationService,
} from "./service/vendorApplication.service";
import type { IWhatsAppService } from "./service/whatsapp/IWhatsAppService";
import {
  WhatsAppService,
  whatsappService,
} from "./service/whatsapp/whatsapp.service";

export interface BackendContainer {
  repositories: {
    space: ISpaceRepository;
    booking: IBookingRepository;
    payment: IPaymentRepository;
    vendor: IVendorRepository;
    vendorApplication: IVendorApplicationRepository;
    admin: IAdminRepository;
    profile: IProfileRepository;
    ai: IAiRepository;
    whatsapp: IWhatsAppRepository;
  };
  services: {
    email: IEmailService;
    storage: IStorageService;
    space: ISpaceService;
    payment: IPaymentService;
    booking: IBookingService;
    vendor: IVendorService;
    vendorApplication: IVendorApplicationService;
    admin: IAdminService;
    profile: IProfileService;
    ai: IAiService;
    whatsapp: IWhatsAppService;
  };
  handlers: {
    health: IHealthHandler;
    space: ISpaceHandler;
    booking: IBookingHandler;
    payment: IPaymentHandler;
    vendor: IVendorHandler;
    vendorApplication: IVendorApplicationHandler;
    admin: IAdminHandler;
    profile: IProfileHandler;
    ai: IAiHandler;
    whatsapp: IWhatsAppHandler;
  };
}

/**
 * Wires all backend repositories, services, and HTTP handlers with explicit constructor injection.
 */
export function createContainer(db: typeof prisma = prisma): BackendContainer {
  // 1. Repositories
  const spaceRepository: ISpaceRepository = new SpaceRepository(db);
  const bookingRepository: IBookingRepository = new BookingRepository(db);
  const paymentRepository: IPaymentRepository = new PaymentRepository(db);
  const vendorRepository: IVendorRepository = new VendorRepository(db);
  const vendorApplicationRepository: IVendorApplicationRepository =
    new VendorApplicationRepository(db);
  const adminRepository: IAdminRepository = new AdminRepository(db);
  const profileRepository: IProfileRepository = new ProfileRepository(db);
  const aiRepository: IAiRepository = new AiRepository(db);
  const whatsappRepository: IWhatsAppRepository = new WhatsAppRepository(db);

  // 2. Services
  const emailService: IEmailService = new EmailService();
  const storageService: IStorageService = new StorageService(db);
  const spaceService: ISpaceService = new SpaceService(spaceRepository);
  const paymentService: IPaymentService = new PaymentService(paymentRepository);
  const bookingService: IBookingService = new BookingService(
    bookingRepository,
    undefined,
    undefined,
    paymentService,
  );
  const vendorService: IVendorService = new VendorService(vendorRepository);
  const vendorApplicationService: IVendorApplicationService =
    new VendorApplicationService(vendorApplicationRepository);
  const adminService: IAdminService = new AdminService(adminRepository);
  const profileService: IProfileService = new ProfileService(
    profileRepository,
    emailService,
  );
  const aiService: IAiService = new AiService(aiRepository);
  const whatsappService: IWhatsAppService = new WhatsAppService(
    whatsappRepository,
    aiService,
    undefined,
    db,
  );

  // 3. Handlers
  const healthHandler: IHealthHandler = new HealthHandler();
  const spaceHandler: ISpaceHandler = new SpaceHandler(spaceService);
  const bookingHandler: IBookingHandler = new BookingHandler(bookingService);
  const paymentHandler: IPaymentHandler = new PaymentHandler(paymentService);
  const vendorHandler: IVendorHandler = new VendorHandler(
    vendorService,
    storageService,
  );
  const vendorApplicationHandler: IVendorApplicationHandler =
    new VendorApplicationHandler(vendorApplicationService, storageService);
  const adminHandler: IAdminHandler = new AdminHandler(adminService);
  const profileHandler: IProfileHandler = new ProfileHandler(
    profileService,
    storageService,
  );
  const aiHandler: IAiHandler = new AiHandler(aiService);
  const whatsappHandler: IWhatsAppHandler = new WhatsAppHandler(
    whatsappService,
  );

  return {
    repositories: {
      space: spaceRepository,
      booking: bookingRepository,
      payment: paymentRepository,
      vendor: vendorRepository,
      vendorApplication: vendorApplicationRepository,
      admin: adminRepository,
      profile: profileRepository,
      ai: aiRepository,
      whatsapp: whatsappRepository,
    },
    services: {
      email: emailService,
      storage: storageService,
      space: spaceService,
      payment: paymentService,
      booking: bookingService,
      vendor: vendorService,
      vendorApplication: vendorApplicationService,
      admin: adminService,
      profile: profileService,
      ai: aiService,
      whatsapp: whatsappService,
    },
    handlers: {
      health: healthHandler,
      space: spaceHandler,
      booking: bookingHandler,
      payment: paymentHandler,
      vendor: vendorHandler,
      vendorApplication: vendorApplicationHandler,
      admin: adminHandler,
      profile: profileHandler,
      ai: aiHandler,
      whatsapp: whatsappHandler,
    },
  };
}

export const container: BackendContainer = {
  repositories: {
    space: spaceRepository,
    booking: bookingRepository,
    payment: paymentRepository,
    vendor: vendorRepository,
    vendorApplication: vendorApplicationRepository,
    admin: adminRepository,
    profile: profileRepository,
    ai: aiRepository,
    whatsapp: whatsappRepository,
  },
  services: {
    email: emailService,
    storage: storageService,
    space: spaceService,
    payment: paymentService,
    booking: bookingService,
    vendor: vendorService,
    vendorApplication: vendorApplicationService,
    admin: adminService,
    profile: profileService,
    ai: aiService,
    whatsapp: whatsappService,
  },
  handlers: {
    health: healthHandler,
    space: spaceHandler,
    booking: bookingHandler,
    payment: paymentHandler,
    vendor: vendorHandler,
    vendorApplication: vendorApplicationHandler,
    admin: adminHandler,
    profile: profileHandler,
    ai: aiHandler,
    whatsapp: whatsappHandler,
  },
};
