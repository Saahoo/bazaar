import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

interface SearchParams {
  category?: number;
  query?: string;
  city?: string;
  priceMin?: number;
  priceMax?: number;
  conditions?: string[];
  wheelDriveType?: string;
  sortBy?: 'newest' | 'oldest' | 'priceLow' | 'priceHigh' | 'mostViewed' | 'mostFavorited';
  limit?: number;
  offset?: number;
  // Vehicle filters
  vehicleMake?: string;
  vehicleModel?: string;
  yearMin?: number;
  yearMax?: number;
  fuelTypes?: string[];
  gearTypes?: string[];
  bodyTypes?: string[];
  kmMin?: number;
  kmMax?: number;
  enginePowerRange?: string;
  engineCapacityRange?: string;
  vehicleColor?: string;
  numberPlateCity?: string;
  vehicleWheelDrive?: string;
  fromOwner?: boolean;
  // Real Estate filters
  purpose?: string;
  propertyType?: string;
  area?: string;
  currency?: string;
  bedroomsMin?: number;
  bedroomsMax?: number;
  bathroomsMin?: number;
  bathroomsMax?: number;
  areaSizeMin?: number;
  areaSizeMax?: number;
  floorNumber?: number;
  yearBuiltMin?: number;
  yearBuiltMax?: number;
  parkingSpaces?: number;
  balcony?: boolean;
  elevator?: boolean;
  furnishing?: string;
  condition?: string;
  kitchenType?: string;
  commercialType?: string;
  meetingRooms?: number;
  washrooms?: number;
  landType?: string;
  roadAccess?: boolean;
  cornerPlot?: boolean;
  industrialType?: string;
  ceilingHeight?: string;
  loadingDocks?: string;
  // Electronics filters
  electronicsSubcategory?: string;
  electronicsSellerType?: string;
  electronicsPostedDate?: string;
  electronicsCondition?: string;
  electronicsKeywords?: string;
  // Fashion filters
  fashionSubcategory?: string;
  fashionSellerType?: string;
  fashionPostedDate?: string;
  fashionCondition?: string;
  fashionKeywords?: string;
  fashionBrand?: string;
  fashionClothingType?: string;
  fashionGender?: string;
  fashionSize?: string[];
  fashionFitType?: string;
  fashionColor?: string[];
  fashionMaterial?: string;
  fashionSleeveType?: string;
  fashionPattern?: string;
  fashionSeason?: string;
  fashionOccasion?: string;
  fashionAuthenticity?: string;
  fashionWarranty?: string;
  fashionTagsAvailable?: string;
  fashionModel?: string;
  fashionShoeType?: string;
  fashionOriginalBox?: string;
  fashionUsageType?: string;
  fashionBagType?: string;
  fashionClosureType?: string;
  fashionStrapType?: string;
  fashionWaterproof?: string;
  fashionType?: string;
  fashionStyle?: string;
  fashionDisplayType?: string;
  fashionStrapMaterial?: string;
  fashionDialShape?: string;
  fashionMovement?: string;
  fashionWaterResistant?: string;
  fashionStoneType?: string;
  fashionCertification?: string;
  // Spare Parts filters
  sparePartsSubcategory?: string;
  sparePartsSellerType?: string;
  sparePartsPostedDate?: string;
  sparePartsCondition?: string;
  sparePartsKeyword?: string;
  sparePartsBrand?: string;
  sparePartsMake?: string;
  sparePartsModel?: string;
  sparePartsYearFrom?: string;
  sparePartsYearTo?: string;
  sparePartsEngineType?: string;
  sparePartsTransmission?: string;
  sparePartsDeviceType?: string;
  sparePartsCompatibleBrand?: string;
  sparePartsCompatibleModel?: string;
  sparePartsVersionSeries?: string;
  sparePartsPartName?: string;
  sparePartsPartType?: string[];
  sparePartsPartNumber?: string;
  sparePartsOemAftermarket?: string;
  sparePartsMaterial?: string;
  sparePartsColor?: string;
  sparePartsWeightMin?: string;
  sparePartsWeightMax?: string;
  sparePartsDimensionLength?: string;
  sparePartsDimensionWidth?: string;
  sparePartsDimensionHeight?: string;
  sparePartsWarranty?: string;
  sparePartsAvailability?: string;
  sparePartsPlacement?: string;
  sparePartsMileage?: string;
  sparePartsInstallationType?: string;
  sparePartsIncludedComponents?: string[];
  sparePartsCertification?: string;
  sparePartsVoltage?: string;
  sparePartsPowerRating?: string;
  sparePartsConnectorType?: string;
  sparePartsCompatibilityType?: string;
  sparePartsSafetyCertification?: string;
  sparePartsMachineType?: string;
  sparePartsLoadCapacity?: string;
  sparePartsOperatingPressure?: string;
  sparePartsTemperatureRange?: string;
  sparePartsIndustrialGrade?: string;
  // Health & Beauty filters
  healthBeautySubcategory?: string;
  healthBeautySellerType?: string;
  healthBeautyPostedDate?: string;
  healthBeautyKeywords?: string;
  healthBeautyCondition?: string;
  healthBeautyBrand?: string;
  healthBeautyProductType?: string;
  healthBeautyGender?: string;
  healthBeautyFormulation?: string;
  healthBeautySkinType?: string;
  healthBeautyConcern?: string;
  healthBeautyHasSpf?: string;
  healthBeautyOrganicNatural?: string;
  healthBeautyDermatologicallyTested?: string;
  healthBeautyHairType?: string;
  healthBeautySulfateFree?: string;
  healthBeautyOrganic?: string;
  healthBeautyFinish?: string;
  healthBeautyCoverage?: string;
  healthBeautyWaterproof?: string;
  healthBeautyFragranceFamily?: string;
  healthBeautyConcentration?: string;
  healthBeautyPrescriptionRequired?: string;
  healthBeautyPowerSource?: string;
  healthBeautyUsageArea?: string;
  healthBeautyWarranty?: string;
  // Home & Furniture filters
  homeFurnitureSubcategory?: string;
  homeFurnitureSellerType?: string;
  homeFurniturePostedDate?: string;
  homeFurnitureKeywords?: string;
  homeFurnitureCondition?: string;
  homeFurnitureBrand?: string;
  homeFurnitureFurnitureType?: string;
  homeFurnitureMaterial?: string;
  homeFurnitureColor?: string[];
  homeFurnitureLength?: string;
  homeFurnitureWidth?: string;
  homeFurnitureHeight?: string;
  homeFurnitureWeight?: string;
  homeFurnitureSeatingCapacity?: string;
  homeFurnitureStyle?: string;
  homeFurnitureAssemblyRequired?: string;
  homeFurnitureConditionDetails?: string;
  homeFurnitureUsage?: string;
  homeFurnitureWarranty?: string;
  homeFurnitureIncludedItems?: string;
  homeFurnitureDecorType?: string;
  homeFurnitureTheme?: string;
  homeFurnitureHandmade?: string;
  homeFurnitureSetOrSingle?: string;
  homeFurnitureProductType?: string;
  homeFurnitureCapacity?: string;
  homeFurnitureDishwasherSafe?: string;
  homeFurnitureMicrowaveSafe?: string;
  homeFurnitureSetSize?: string;
  homeFurnitureLightingType?: string;
  homeFurniturePowerSource?: string;
  homeFurnitureWattage?: string;
  homeFurnitureLightColor?: string;
  homeFurnitureSmartLighting?: string;
  homeFurnitureDimmable?: string;
  homeFurnitureInstallationType?: string;
  homeFurnitureStorageType?: string;
  homeFurnitureCompartments?: string;
  homeFurnitureWallMounted?: string;
  homeFurnitureLockable?: string;
  homeFurnitureCustomSpec1Key?: string;
  homeFurnitureCustomSpec1Value?: string;
  homeFurnitureCustomSpec2Key?: string;
  homeFurnitureCustomSpec2Value?: string;
  homeFurnitureCustomSpec3Key?: string;
  homeFurnitureCustomSpec3Value?: string;
  // Jobs filters
  jobsSubcategory?: string;
  jobsKeywords?: string;
  jobsCondition?: string;
  jobsPostedDate?: string;
  jobsSellerType?: string;
  jobsEmploymentType?: string;
  jobsExperienceLevel?: string;
  jobsMinSalary?: string;
  jobsMaxSalary?: string;
  jobsCurrency?: string;
  jobsBenefits?: string[];
  jobsIsRemote?: string;
  jobsCountry?: string;
  jobsCity?: string;
  jobsApplicationMethod?: string;
  // Services filters
  servicesSubcategory?: string;
  servicesKeywords?: string;
  servicesCondition?: string;
  servicesPostedDate?: string;
  servicesSellerType?: string;
  servicesServiceType?: string;
  servicesExperienceYears?: string;
  servicesCertification?: string;
  servicesWarranty?: string;
  servicesWarrantyDuration?: string;
  servicesToolsProvided?: string;
  servicesSparePartsIncluded?: string;
  servicesServiceDuration?: string;
  servicesMaterialsIncluded?: string;
  servicesSpecializedIn?: string;
  servicesGenderServed?: string;
  servicesCertifiedProfessional?: string;
  servicesProductsUsed?: string;
  servicesSessionDuration?: string;
  servicesHomeServiceAvailable?: string;
  servicesSubjectCourse?: string;
  servicesLevel?: string;
  servicesMode?: string;
  servicesGroupOrIndividual?: string;
  servicesDurationPerSession?: string;
  servicesSkills?: string[];
  servicesToolsTechnologies?: string;
  servicesDeliveryTime?: string;
  servicesRevisionsIncluded?: string;
  servicesPortfolioLink?: string;
  servicesEventTypes?: string[];
  servicesTeamSize?: string;
  servicesEquipmentProvided?: string;
  servicesTravelAvailable?: string;
  servicesDuration?: string;
  servicesIndustry?: string;
  servicesConsultationMode?: string;
  servicesSpecialization?: string;
  servicesLicenseVerified?: string;
  servicesClinicOrHome?: string;
  servicesEmergencyAvailable?: string;
  servicesCustomServiceType?: string;
  servicesDescriptionDetail?: string;
  // Sports & Hobby filters
  sportsHobbySubcategory?: string;
  sportsHobbyKeywords?: string;
  sportsHobbyCondition?: string;
  sportsHobbyPostedDate?: string;
  sportsHobbySellerType?: string;
  sportsHobbyBrand?: string;
  sportsHobbyAgeGroup?: string;
  sportsHobbyMaterial?: string;
  sportsHobbyEquipmentType?: string;
  sportsHobbySize?: string;
  sportsHobbyWeight?: string;
  sportsHobbyGearType?: string;
  sportsHobbyMaxWeight?: string;
  sportsHobbyFoldable?: boolean;
  sportsHobbyWaterproof?: boolean;
  sportsHobbySeason?: string;
  sportsHobbyCapacity?: string;
  sportsHobbySport?: string;
  sportsHobbyTeamSize?: string;
  sportsHobbyLeagueApproved?: boolean;
  sportsHobbySportType?: string;
  sportsHobbySkillLevel?: string;
  sportsHobbyCollectibleType?: string;
  sportsHobbyYear?: number;
  sportsHobbyAuthenticity?: boolean;
  sportsHobbyLimitedEdition?: boolean;
  sportsHobbyToolType?: string;
  sportsHobbyPowerSource?: string;
  sportsHobbySafetyFeatures?: string;
  sportsHobbyInstrumentType?: string;
  sportsHobbyAccessoriesIncluded?: string;
  sportsHobbySupplyType?: string;
  sportsHobbyQuantity?: number;
  sportsHobbyNonToxic?: boolean;
  sportsHobbyGameType?: string;
  sportsHobbyPlayerCount?: string;
  sportsHobbyCompleteSet?: boolean;
  sportsHobbyAgeRecommendation?: string;
  // Animals & Livestock filters
  animalsLivestockSubcategory?: string;
  animalsLivestockKeywords?: string;
  animalsLivestockCondition?: string;
  animalsLivestockPostedDate?: string;
  animalsLivestockSellerType?: string;
  animalsLivestockBreed?: string;
  animalsLivestockQuantity?: number;
  animalsLivestockAge?: number;
  animalsLivestockAgeUnit?: string;
  animalsLivestockHealthStatus?: string;
  animalsLivestockPrice?: number;
  animalsLivestockPriceType?: string;
  animalsLivestockColor?: string;
  animalsLivestockWeight?: string;
  animalsLivestockGender?: string;
  animalsLivestockMilkProduction?: string;
  animalsLivestockPregnancyStatus?: string;
  animalsLivestockHornStatus?: string;
  animalsLivestockEggProduction?: string;
  animalsLivestockHousingType?: string;
  animalsLivestockVaccinationRecord?: string;
  animalsLivestockWoolType?: string;
  animalsLivestockMeatType?: string;
  animalsLivestockHeight?: string;
  animalsLivestockTrainingLevel?: string;
  animalsLivestockDiscipline?: string;
  animalsLivestockPetType?: string;
  animalsLivestockVaccinated?: string;
  animalsLivestockSpayedNeutered?: string;
  animalsLivestockMicrochipped?: string;
  animalsLivestockPedigree?: string;
  animalsLivestockWaterType?: string;
  animalsLivestockTankSize?: string;
  animalsLivestockBreedingStatus?: string;
  // Food & Agriculture filters
  foodAgricultureSubcategory?: string;
  foodAgricultureKeywords?: string;
  foodAgricultureCondition?: string;
  foodAgriculturePostedDate?: string;
  foodAgricultureSellerType?: string;
  foodAgricultureQuantity?: number;
  foodAgricultureUnit?: string;
  foodAgricultureGrade?: string;
  foodAgricultureFreshness?: string;
  foodAgricultureOrigin?: string;
  foodAgricultureCertification?: string;
  foodAgricultureDeliveryAvailable?: string;
  foodAgricultureMinOrder?: string;
  foodAgricultureBrand?: string;
  foodAgricultureOrganicCertification?: string;
  foodAgricultureProductType?: string;
  foodAgricultureShelfLife?: string;
  foodAgricultureVariety?: string;
  foodAgricultureMoistureContent?: string;
  foodAgricultureGrainVariety?: string;
  foodAgriculturePackagingType?: string;
  foodAgricultureSpiceType?: string;
  foodAgricultureFormType?: string;
  foodAgricultureDairyType?: string;
  foodAgricultureFatContent?: string.
  foodAgricultureSeedType?: string.
  foodAgricultureFeedType?: string.
  foodAgricultureAnimalType?: string.
  foodAgricultureChemicalType?: string.
  foodAgricultureEquipmentType?: string.
  foodAgricultureBeverageType?: string.
  foodAgricultureFlavor?: string.
  // Books & Education filters
  booksEducationSubcategory?: string.
  booksEducationKeywords?: string.
  booksEducationCondition?: string.
  booksEducationPostedDate?: string.
  booksEducationSellerType?: string.
  booksEducationSubjectMatter?: string.
  booksEducationEducationLevel?: string.
  booksEducationLanguage?: string.
  booksEducationDeliveryAvailable?: string.
  booksEducationAuthor?: string.
  booksEducationIsbn?: string.
  booksEducationEdition?: string.
  booksEducationPublicationYear?: number.
  booksEducationPublisher?: string.
  booksEducationBookCondition?: string.
  booksEducationBookFormat?: string.
  booksEducationPages?: number.
  booksEducationIsTextbook?: boolean.
  booksEducationEbookFormat?: string.
  booksEducationFileSize?: string.
  booksEducationDrmProtected?: boolean.
  booksEducationInstructor?: string.
  booksEducationPlatform?: string.
  booksEducationCourseDuration?: string.
  booksEducationExperienceLevel?: string.
  booksEducationCertification?: string.
  booksEducationTeachingMode?: string.
  booksEducationLessonsCount?: number.
  booksEducationHasLiveSessions?: boolean.
  booksEducationHasAssignments?: boolean.
  booksEducationTutorName?: string.
  booksEducationQualification?: string.
  booksEducationExperienceYears?: number.
  booksEducationSessionDuration?: string.
  booksEducationAvailableDays?: string[].
  booksEducationGroupTutoring?: boolean.
  booksEducationFreeTrial?: boolean.
  booksEducationSupplyType?: string.
  booksEducationBrand?: string.
  booksEducationItemCondition?: string.
  booksEducationAgeRange?: string.
  // Baby & Kids filters
  babyKidsSubcategory?: string.
  babyKidsKeywords?: string.
  babyKidsCondition?: string.
  babyKidsPostedDate?: string.
  babyKidsSellerType?: string.
  babyKidsAgeRange?: string.
  babyKidsGender?: string.
  babyKidsDeliveryAvailable?: string.
  babyKidsClothingType?: string.
  babyKidsSize?: string.
  babyKidsMaterial?: string.
  babyKidsSeason?: string.
  babyKidsBrand?: string.
  babyKidsToyType?: string.
  babyKidsToyMaterial?: string.
  babyKidsSafetyCertified?: boolean.
  babyKidsGearType?: string.
  babyKidsFeatures?: string.
  babyKidsFeedingType?: string.
  babyKidsBpaFree?: boolean.
  babyKidsStrollerType?: string.
  babyKidsFoldable?: boolean.
  babyKidsWeightCapacity?: string.
  babyKidsFurnitureType?: string.
  babyKidsFurnitureMaterial?: string.
  babyKidsAssemblyRequired?: boolean.
  babyKidsDiaperType?: string.
  babyKidsDiaperSize?: string.
  babyKidsQuantity?: number.
  babyKidsFootwearType?: string.
  babyKidsFootwearSize?: string.
  babyKidsFootwearMaterial?: string.
  babyKidsSupplyType?: string.
  babyKidsGradeLevel?: string.
  // Business & Industry filters
  businessIndustrySubcategory?: string.
  businessIndustryKeywords?: string.
  businessIndustryCondition?: string.
  businessIndustryPostedDate?: string.
  businessIndustrySellerType?: string.
  businessIndustryBusinessType?: string.
  businessIndustryIndustrySector?: string.
  businessIndustryPriceType?: string.
  businessIndustryDeliveryAvailable?: string.
  businessIndustryWarranty?: string.
  businessIndustryMachineryType?: string.
  businessIndustryBrand?: string.
  businessIndustryModel?: string.
  businessIndustryPowerSource?: string.
  businessIndustryPowerRating?: string.
  businessIndustryYearOfManufacture?: number.
  businessIndustryOperatingHours?: number.
  businessIndustryCertification?: string.
  businessIndustryEquipmentType?: string.
  businessIndustrySpecifications?: string.
  businessIndustryQuantity?: number.
  businessIndustryMaterialType?: string.
  businessIndustryUnit?: string.
  businessIndustryGrade?: string.
  businessIndustryOrigin?: string.
  businessIndustryMinOrder?: string.
  businessIndustryServiceType?: string.
  businessIndustryExperienceYears?: number.
  businessIndustryTeamSize?: string.
  businessIndustryServiceArea?: string.
  businessIndustryAvailableHours?: string.
  businessIndustryLicensed?: boolean.
  businessIndustryFreeConsultation?: boolean.
  businessIndustryManufacturingType?: string.
  businessIndustryProductionCapacity?: string.
  businessIndustryLeadTime?: string.
  businessIndustryCustomOrders?: boolean.
  businessIndustryWholesaleCategory?: string.
  businessIndustryBulkDiscount?: boolean.
  businessIndustrySafetyType?: string.
  businessIndustryStandardCompliance?: string.
  businessIndustryToolsType?: string.
  businessIndustryMaterial?: string.
  businessIndustryBusinessDetails?: string.
  // Shopping & Groceries filters
  shoppingGroceriesSubcategory?: string.
  shoppingGroceriesKeywords?: string.
  shoppingGroceriesCondition?: string.
  shoppingGroceriesPostedDate?: string.
  shoppingGroceriesSellerType?: string.
  shoppingGroceriesPriceType?: string.
  shoppingGroceriesDeliveryAvailable?: string.
  shoppingGroceriesMinOrder?: string.
  shoppingGroceriesQuantity?: number.
  shoppingGroceriesUnit?: string.
  shoppingGroceriesFoodType?: string.
  shoppingGroceriesPackagingType?: string.
  shoppingGroceriesShelfLife?: string.
  shoppingGroceriesDietaryInfo?: string.
  shoppingGroceriesBeverageType?: string.
  shoppingGroceriesVolume?: string.
  shoppingGroceriesItemType?: string.
  shoppingGroceriesMaterial?: string.
  shoppingGroceriesDimensions?: string.
  shoppingGroceriesCareType?: string.
  shoppingGroceriesSkinType?: string.
  shoppingGroceriesSnackType?: string.
  shoppingGroceriesFlavor?: string.
  shoppingGroceriesProductType?: string.
  shoppingGroceriesAgeRange?: string.
  shoppingGroceriesSafetyCert?: string.
  shoppingGroceriesCleaningType?: string.
  shoppingGroceriesSurfaceType?: string.
  shoppingGroceriesBakeryType?: string.
  shoppingGroceriesFreshness?: string.
  shoppingGroceriesAllergenInfo?: string.
  shoppingGroceriesStorageTemp?: string.
  shoppingGroceriesDairyType?: string.
  shoppingGroceriesFatContent?: string.
  shoppingGroceriesStorageType?: string.
  shoppingGroceriesVariety?: string.
  shoppingGroceriesRipeness?: string.
  shoppingGroceriesOrigin?: string.
  shoppingGroceriesMeatType?: string.
  shoppingGroceriesCutType?: string.
  shoppingGroceriesCertification?: string.
  shoppingGroceriesSpiceType?: string.
  shoppingGroceriesFormType?: string.
  shoppingGroceriesSellerType?: string.
  // Construction & Materials filters
  constructionMaterialsSubcategory?: string.
  constructionMaterialsKeywords?: string.
  constructionMaterialsCondition?: string.
  constructionMaterialsPostedDate?: string.
  constructionMaterialsSellerType?: string.
  constructionMaterialsPriceType?: string.
  constructionMaterialsDeliveryAvailable?: string.
  constructionMaterialsMinOrder?: string.
  constructionMaterialsQuantity?: number.
  constructionMaterialsUnit?: string.
  constructionMaterialsCementType?: string.
  constructionMaterialsCementGrade?: string.
  constructionMaterialsPackagingType?: string.
  constructionMaterialsSteelType?: string.
  constructionMaterialsDiameter?: string.
  constructionMaterialsLength?: string.
  constructionMaterialsSteelGrade?: string.
  constructionMaterialsBrickType?: string.
  constructionMaterialsBrickSize?: string.
  constructionMaterialsCompressiveStrength?: string.
  constructionMaterialsWoodType?: string.
  constructionMaterialsTreatment?: string.
  constructionMaterialsDimensions?: string.
  constructionMaterialsAggregateType?: string.
  constructionMaterialsGrainSize?: string.
  constructionMaterialsSource?: string.
  constructionMaterialsPlumbingType?: string.
  constructionMaterialsPlumbingMaterial?: string.
  constructionMaterialsElectricalType?: string.
  constructionMaterialsVoltage?: string.
  constructionMaterialsElectricalCert?: string.
  constructionMaterialsRoofingType?: string.
  constructionMaterialsRoofingMaterial?: string.
  constructionMaterialsThickness?: string.
  constructionMaterialsPaintType?: string.
  constructionMaterialsFinishType?: string.
  constructionMaterialsCoverage?: string.
  constructionMaterialsTileType?: string.
  constructionMaterialsTileMaterial?: string.
  constructionMaterialsTileSize?: string.
  constructionMaterialsHardwareType?: string.
  constructionMaterialsHardwareMaterial?: string.
  constructionMaterialsBrand?: string.
  constructionMaterialsInsulationType?: string.
  constructionMaterialsRValue?: string.
  constructionMaterialsInsulationThickness?: string.
  constructionMaterialsGlassType?: string.
  constructionMaterialsGlassThickness?: string.
  constructionMaterialsFrameType?: string.
}

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const searchParams = request.nextUrl.searchParams;

    // Parse all search parameters
    const params: SearchParams = {
      category: searchParams.get('category') ? parseInt(searchParams.get('category')!) : undefined,
      query: searchParams.get('query') || undefined,
      city: searchParams.get('city') || undefined,
      priceMin: searchParams.get('priceMin') ? parseFloat(searchParams.get('priceMin')!) : undefined,
      priceMax: searchParams.get('priceMax') ? parseFloat(searchParams.get('priceMax')!) : undefined,
      conditions: searchParams.get('conditions') ? searchParams.get('conditions')!.split(',') : undefined,
      wheelDriveType: searchParams.get('wheelDriveType') as any,
      sortBy: (searchParams.get('sortBy') as any) || 'newest',
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 20,
      offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0,

      // Parse all filter parameters - just pass them through to the query builder
      ...Object.fromEntries(
        Array.from(searchParams.entries()).map(([key, value]) => [key, value])
      ),
    };

    // Build the query
    let query = supabase
      .from('listings')
      .select(`
        *,
        profiles!inner(display_name, avatar_url, phone),
        photos(photo_url, display_order)
      `)
      .eq('status', 'active')
      .is('deleted_at', null)
      .order('created_at', { ascending: false })
      .range(params.offset, params.offset + params.limit - 1);

    // Apply category filter
    if (params.category) {
      query = query.eq('category_id', params.category);
    }

    // Apply text search
    if (params.query) {
      const normalizedQuery = params.query.trim().replace(/,/g, '');
      if (normalizedQuery.length > 0) {
        query = query.or(`title.ilike.%${normalizedQuery}%,description.ilike.%${normalizedQuery}%`);
      }
    }

    // Apply city filter
    if (params.city) {
      query = query.ilike('city', params.city);
    }

    // Apply price range
    if (params.priceMin !== undefined) {
      query = query.gte('price', params.priceMin);
    }
    if (params.priceMax !== undefined) {
      query = query.lte('price', params.priceMax);
    }

    // Apply conditions
    if (params.conditions && params.conditions.length > 0) {
      query = query.in('condition', params.conditions);
    }

    // Apply wheel drive type
    if (params.wheelDriveType) {
      query = query.contains('metadata', { wheelDriveType: params.wheelDriveType });
    }

    // Vehicle-specific filters
    if (params.vehicleMake) {
      query = query.contains('metadata', { make: params.vehicleMake });
    }
    if (params.vehicleModel) {
      query = query.contains('metadata', { model: params.vehicleModel });
    }
    if (params.yearMin !== undefined) {
      query = query.gte('metadata->>year', params.yearMin.toString());
    }
    if (params.yearMax !== undefined) {
      query = query.lte('metadata->>year', params.yearMax.toString());
    }
    if (params.fuelTypes && params.fuelTypes.length > 0) {
      query = query.in('metadata->>engineType', params.fuelTypes);
    }
    if (params.gearTypes && params.gearTypes.length > 0) {
      query = query.in('metadata->>gearType', params.gearTypes);
    }
    if (params.bodyTypes && params.bodyTypes.length > 0) {
      query = query.in('metadata->>bodyType', params.bodyTypes);
    }
    if (params.kmMin !== undefined) {
      query = query.gte('metadata->>mileage', params.kmMin.toString());
    }
    if (params.kmMax !== undefined) {
      query = query.lte('metadata->>mileage', params.kmMax.toString());
    }
    if (params.enginePowerRange) {
      // Handle engine power ranges via metadata
      // This would need a more complex query, simplified for now
    }
    if (params.engineCapacityRange) {
      // Handle engine capacity ranges via metadata
    }
    if (params.vehicleColor) {
      query = query.contains('metadata', { color: params.vehicleColor });
    }
    if (params.numberPlateCity) {
      query = query.contains('metadata', { numberPlateCity: params.numberPlateCity });
    }
    if (params.vehicleWheelDrive) {
      query = query.contains('metadata', { wheelDriveType: params.vehicleWheelDrive });
    }
    if (params.fromOwner !== undefined) {
      query = query.eq('from_owner', params.fromOwner);
    }

    // Real Estate filters
    if (params.purpose) {
      query = query.contains('metadata', { purpose: params.purpose });
    }
    if (params.propertyType) {
      query = query.contains('metadata', { propertyType: params.propertyType });
    }
    if (params.area) {
      query = query.contains('metadata', { area: params.area });
    }
    if (params.currency) {
      query = query.contains('metadata', { currency: params.currency });
    }
    if (params.bedroomsMin !== undefined) {
      query = query.gte('metadata->>bedrooms', params.bedroomsMin.toString());
    }
    if (params.bedroomsMax !== undefined) {
      query = query.lte('metadata->>bedrooms', params.bedroomsMax.toString());
    }
    if (params.bathroomsMin !== undefined) {
      query = query.gte('metadata->>bathrooms', params.bathroomsMin.toString());
    }
    if (params.bathroomsMax !== undefined) {
      query = query.lte('metadata->>bathrooms', params.bathroomsMax.toString());
    }
    if (params.areaSizeMin !== undefined) {
      query = query.gte('metadata->>areaSize', params.areaSizeMin.toString());
    }
    if (params.areaSizeMax !== undefined) {
      query = query.lte('metadata->>areaSize', params.areaSizeMax.toString());
    }
    if (params.floorNumber !== undefined) {
      query = query.contains('metadata', { floorNumber: params.floorNumber.toString() });
    }
    if (params.yearBuiltMin !== undefined) {
      query = query.gte('metadata->>yearBuilt', params.yearBuiltMin.toString());
    }
    if (params.yearBuiltMax !== undefined) {
      query = query.lte('metadata->>yearBuilt', params.yearBuiltMax.toString());
    }
    if (params.parkingSpaces !== undefined) {
      query = query.contains('metadata', { parkingSpaces: params.parkingSpaces.toString() });
    }
    if (params.balcony !== undefined) {
      query = query.contains('metadata', { balcony: params.balcony.toString() });
    }
    if (params.elevator !== undefined) {
      query = query.contains('metadata', { elevator: params.elevator.toString() });
    }
    if (params.furnishing) {
      query = query.contains('metadata', { furnishing: params.furnishing });
    }
    if (params.condition) {
      query = query.contains('metadata', { condition: params.condition });
    }
    if (params.kitchenType) {
      query = query.contains('metadata', { kitchenType: params.kitchenType });
    }
    if (params.commercialType) {
      query = query.contains('metadata', { commercialType: params.commercialType });
    }
    if (params.meetingRooms !== undefined) {
      query = query.contains('metadata', { meetingRooms: params.meetingRooms.toString() });
    }
    if (params.washrooms !== undefined) {
      query = query.contains('metadata', { washrooms: params.washrooms.toString() });
    }
    if (params.landType) {
      query = query.contains('metadata', { landType: params.landType });
    }
    if (params.roadAccess !== undefined) {
      query = query.contains('metadata', { roadAccess: params.roadAccess.toString() });
    }
    if (params.cornerPlot !== undefined) {
      query = query.contains('metadata', { cornerPlot: params.cornerPlot.toString() });
    }
    if (params.industrialType) {
      query = query.contains('metadata', { industrialType: params.industrialType });
    }
    if (params.ceilingHeight) {
      query = query.contains('metadata', { ceilingHeight: params.ceilingHeight });
    }
    if (params.loadingDocks) {
      query = query.contains('metadata', { loadingDocks: params.loadingDocks });
    }

    // Electronics filters
    if (params.electronicsSubcategory) {
      query = query.contains('metadata', { subcategory: params.electronicsSubcategory });
    }
    if (params.electronicsSellerType === 'individual') {
      query = query.eq('from_owner', true);
    }
    if (params.electronicsSellerType === 'dealer') {
      query = query.eq('from_owner', false);
    }
    if (params.electronicsPostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.electronicsPostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.electronicsPostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.electronicsPostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.electronicsCondition) {
      query = query.contains('metadata', { condition: params.electronicsCondition });
    }
    if (params.electronicsKeywords) {
      query = query.or(`title.ilike.%${params.electronicsKeywords}%,description.ilike.%${params.electronicsKeywords}%`);
    }

    // Fashion filters
    if (params.fashionSubcategory) {
      query = query.contains('metadata', { subcategory: params.fashionSubcategory });
    }
    if (params.fashionSellerType === 'Individual') {
      query = query.eq('from_owner', true);
    }
    if (params.fashionSellerType === 'Dealer') {
      query = query.eq('from_owner', false);
    }
    if (params.fashionPostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.fashionPostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.fashionPostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.fashionPostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.fashionCondition) {
      query = query.contains('metadata', { condition: params.fashionCondition });
    }
    if (params.fashionKeywords) {
      query = query.or(`title.ilike.%${params.fashionKeywords}%,description.ilike.%${params.fashionKeywords}%`);
    }
    if (params.fashionBrand) {
      query = query.contains('metadata', { brand: params.fashionBrand });
    }
    // Add more fashion filters...

    // Spare Parts filters
    if (params.sparePartsSubcategory) {
      query = query.contains('metadata', { subcategory: params.sparePartsSubcategory });
    }
    if (params.sparePartsSellerType === 'Individual') {
      query = query.eq('from_owner', true);
    }
    if (params.sparePartsSellerType === 'Dealer') {
      query = query.eq('from_owner', false);
    }
    if (params.sparePartsPostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.sparePartsPostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.sparePartsPostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.sparePartsPostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.sparePartsCondition) {
      query = query.contains('metadata', { condition: params.sparePartsCondition });
    }
    if (params.sparePartsKeyword) {
      query = query.or(`title.ilike.%${params.sparePartsKeyword}%,description.ilike.%${params.sparePartsKeyword}%`);
    }
    // Add more spare parts filters...

    // Health & Beauty filters
    if (params.healthBeautySubcategory) {
      query = query.contains('metadata', { subcategory: params.healthBeautySubcategory });
    }
    if (params.healthBeautySellerType === 'Individual') {
      query = query.eq('from_owner', true);
    }
    if (params.healthBeautySellerType === 'Dealer') {
      query = query.eq('from_owner', false);
    }
    if (params.healthBeautyPostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.healthBeautyPostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.healthBeautyPostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.healthBeautyPostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.healthBeautyKeywords) {
      query = query.or(`title.ilike.%${params.healthBeautyKeywords}%,description.ilike.%${params.healthBeautyKeywords}%`);
    }
    if (params.healthBeautyCondition) {
      query = query.contains('metadata', { condition: params.healthBeautyCondition });
    }
    if (params.healthBeautyBrand) {
      query = query.contains('metadata', { brand: params.healthBeautyBrand });
    }

    // Home & Furniture filters
    if (params.homeFurnitureSubcategory) {
      query = query.contains('metadata', { subcategory: params.homeFurnitureSubcategory });
    }
    if (params.homeFurnitureSellerType === 'Individual') {
      query = query.eq('from_owner', true);
    }
    if (params.homeFurnitureSellerType === 'Dealer') {
      query = query.eq('from_owner', false);
    }
    if (params.homeFurniturePostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.homeFurniturePostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.homeFurniturePostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.homeFurniturePostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.homeFurnitureKeywords) {
      query = query.or(`title.ilike.%${params.homeFurnitureKeywords}%,description.ilike.%${params.homeFurnitureKeywords}%`);
    }
    if (params.homeFurnitureCondition) {
      query = query.contains('metadata', { condition: params.homeFurnitureCondition });
    }
    if (params.homeFurnitureBrand) {
      query = query.contains('metadata', { brand: params.homeFurnitureBrand });
    }

    // Jobs filters
    if (params.jobsSubcategory) {
      query = query.contains('metadata', { subcategory: params.jobsSubcategory });
    }
    if (params.jobsKeywords) {
      query = query.or(`title.ilike.%${params.jobsKeywords}%,description.ilike.%${params.jobsKeywords}%`);
    }
    if (params.jobsCondition) {
      query = query.contains('metadata', { condition: params.jobsCondition });
    }
    if (params.jobsPostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.jobsPostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.jobsPostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.jobsPostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.jobsSellerType === 'Individual') {
      query = query.eq('from_owner', true);
    }
    if (params.jobsSellerType === 'Dealer') {
      query = query.eq('from_owner', false);
    }

    // Services filters
    if (params.servicesSubcategory) {
      query = query.contains('metadata', { subcategory: params.servicesSubcategory });
    }
    if (params.servicesKeywords) {
      query = query.or(`title.ilike.%${params.servicesKeywords}%,description.ilike.%${params.servicesKeywords}%`);
    }
    if (params.servicesCondition) {
      query = query.contains('metadata', { condition: params.servicesCondition });
    }
    if (params.servicesPostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.servicesPostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.servicesPostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.servicesPostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.servicesSellerType === 'Individual') {
      query = query.eq('from_owner', true);
    }
    if (params.servicesSellerType === 'Dealer') {
      query = query.eq('from_owner', false);
    }

    // Sports & Hobby filters
    if (params.sportsHobbySubcategory) {
      query = query.contains('metadata', { subcategory: params.sportsHobbySubcategory });
    }
    if (params.sportsHobbyKeywords) {
      query = query.or(`title.ilike.%${params.sportsHobbyKeywords}%,description.ilike.%${params.sportsHobbyKeywords}%`);
    }
    if (params.sportsHobbyCondition) {
      query = query.contains('metadata', { condition: params.sportsHobbyCondition });
    }
    if (params.sportsHobbyPostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.sportsHobbyPostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.sportsHobbyPostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.sportsHobbyPostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.sportsHobbySellerType === 'Individual') {
      query = query.eq('from_owner', true);
    }
    if (params.sportsHobbySellerType === 'Dealer') {
      query = query.eq('from_owner', false);
    }

    // Animals & Livestock filters
    if (params.animalsLivestockSubcategory) {
      query = query.contains('metadata', { subcategory: params.animalsLivestockSubcategory });
    }
    if (params.animalsLivestockKeywords) {
      query = query.or(`title.ilike.%${params.animalsLivestockKeywords}%,description.ilike.%${params.animalsLivestockKeywords}%`);
    }
    if (params.animalsLivestockCondition) {
      query = query.contains('metadata', { condition: params.animalsLivestockCondition });
    }
    if (params.animalsLivestockPostedDate) {
      const now = new Date();
      const from = new Date(now);
      if (params.animalsLivestockPostedDate === 'today') {
        from.setHours(0, 0, 0, 0);
        query = query.gte('created_at', from.toISOString());
      } else if (params.animalsLivestockPostedDate === 'last7') {
        from.setDate(now.getDate() - 7);
        query = query.gte('created_at', from.toISOString());
      } else if (params.animalsLivestockPostedDate === 'last30') {
        from.setDate(now.getDate() - 30);
        query = query.gte('created_at', from.toISOString());
      }
    }
    if (params.animalsLivestockSellerType === 'individual') {
      query = query.eq('from_owner', true);
    }
    if (params.animalsLivestockSellerType === 'dealer') {
      query = query.eq('from_owner', false);
    }

    // Apply sorting
    switch (params.sortBy) {
      case 'oldest':
        query = query.order('created_at', { ascending: true });
        break;
      case 'priceLow':
        query = query.order('price', { ascending: true });
        break;
      case 'priceHigh':
        query = query.order('price', { ascending: false });
        break;
      case 'mostViewed':
        query = query.order('view_count', { ascending: false });
        break;
      case 'mostFavorited':
        query = query.order('favorite_count', { ascending: false });
        break;
      default:
        query = query.order('created_at', { ascending: false });
    }

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    // Transform data to match client expectations
    const transformed = (data || []).map((row: any) => {
      const profiles = row.profiles as any;
      const photos = row.photos as any[];

      return {
        ...row,
        seller_name: profiles?.display_name || '',
        seller_avatar: profiles?.avatar_url || null,
        seller_phone: profiles?.phone || null,
        photos: (photos || [])
          .sort((a: any, b: any) => a.display_order - b.display_order)
          .map((p: any) => p.photo_url),
      };
    });

    return NextResponse.json({
      listings: transformed,
      count,
      hasMore: transformed.length === params.limit,
    });
  } catch (error) {
    console.error('Search API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}