export type ServiceIconType = 'plant' | 'solar' | 'purifier' | 'chimney';

export interface ServiceItem {
  id: string;
  number: string;
  kicker: string;
  title: string;
  shortDescription: string;
  items: string[];
  image: string;
  imageAlt: string;
  systemTypePlaceholder: string;
  icon: ServiceIconType;
}

export const SERVICE_BANNER_COPY = {
  headline: 'Complete Water & Heating System Solutions',
  subheadline:
    'Professional Cleaning, Servicing, Maintenance, Repair & Replacement Services.',
};

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'water-treatment-plant-services',
    number: '01',
    kicker: 'Commercial & Institutional Plants',
    title: 'Water Treatment Plant Services',
    shortDescription:
      'End-to-end servicing, cleaning, media replacement, and troubleshooting for commercial RO plants, FRP/SS pressure vessels, and well or boring water filtration systems.',
    items: [
      'Water treatment plant cleaning',
      'Complete system servicing and maintenance',
      'Filter media replacement',
      'Plant repair and troubleshooting',
      'Water treatment system installation and upgrades',
    ],
    image: '/assets/aistudio/image_fc4fe771.png',
    imageAlt: 'Commercial water treatment RO plant serviced by Jalapadevi Water Solution Center',
    systemTypePlaceholder: 'e.g. 1000 LPH RO Plant, 50/100 LPH Commercial RO, FRP/Metal Vessel',
    icon: 'plant',
  },
  {
    id: 'solar-water-heater-services',
    number: '02',
    kicker: 'Rooftop Solar Thermal Systems',
    title: 'Solar Water Heater Services',
    shortDescription:
      'Seasonal cleaning, vacuum tube replacement, tank descaling, leakage repair, and full system inspection to restore hot-water efficiency across all capacities.',
    items: [
      'Solar water heater cleaning',
      'Regular servicing and maintenance',
      'Solar tube cleaning and replacement',
      'Tank cleaning',
      'Leakage repair',
      'Heating performance inspection',
      'Complete solar water heater repair and replacement',
    ],
    image: '/assets/aistudio/IQ-SOLAR_Stainless_Steel_Solar_Water_Heater__1__e39c3985.png',
    imageAlt: 'Stainless steel solar water heater and vacuum tubes maintained by Jalapadevi technicians',
    systemTypePlaceholder: 'e.g. Rising 250L SS304, IQ 5G 300L, Vacuum Tube Solar Heater',
    icon: 'solar',
  },
  {
    id: 'water-purifier-services',
    number: '03',
    kicker: 'Domestic RO, UV & UF Units',
    title: 'Water Purifier Services',
    shortDescription:
      'Scheduled filter and membrane replacements, UV lamp checks, internal tank sanitization, and quick fault repair for household and office drinking water purifiers.',
    items: [
      'Water purifier cleaning and servicing',
      'Filter cartridge replacement',
      'RO membrane replacement',
      'UV system maintenance',
      'Water purifier repair',
      'Installation and replacement',
    ],
    image: '/assets/aistudio/image_b477dd70.png',
    imageAlt: 'Domestic RO and UV water purifier unit serviced and maintained in Kathmandu Valley',
    systemTypePlaceholder: 'e.g. WATER IQ Pure, WATER IQ Grand, Rising Prime, 5-Stage RO',
    icon: 'purifier',
  },
  {
    id: 'chimney-services',
    number: '04',
    kicker: 'Kitchen Ventilation & Hoods',
    title: 'Chimney Services',
    shortDescription:
      'Thorough deep cleaning, stubborn grease and oil removal, filter servicing, and motor inspection to keep kitchen hoods hygienic and running quietly.',
    items: [
      'Kitchen chimney deep cleaning',
      'Oil and grease removal',
      'Chimney filter cleaning and replacement',
      'Chimney motor inspection and repair',
      'Chimney servicing and maintenance',
    ],
    image: '/assets/aistudio/image_5f204181.png',
    imageAlt: 'Curved glass hood kitchen chimney cleaned and repaired by Jalapadevi service team',
    systemTypePlaceholder: 'e.g. Curved Glass Hood Chimney, Baffle Filter Chimney, Kitchen Exhaust',
    icon: 'chimney',
  },
];
