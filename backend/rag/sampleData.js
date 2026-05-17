/**
 * Sample RAG Documents
 * 
 * Representative data from WHO guidelines, BIS standards, CGWB, CPCB, and Jal Shakti reports.
 * Used for initial seeding of the Qdrant vector database.
 */

export const sampleDocuments = [
  // WHO Guidelines
  {
    text: `WHO Guidelines for Drinking-water Quality (4th Edition) - Key Parameters:
    
Total Dissolved Solids (TDS): No health-based guideline value is proposed. However, drinking-water with TDS levels greater than 1000 mg/L is increasingly unpalatable. TDS below 600 mg/L is generally considered good quality.

pH: The pH of drinking water should be between 6.5 and 8.5. Water with pH outside this range may cause corrosion of pipes or have an unpleasant taste.

Turbidity: Should not exceed 1 NTU for effective disinfection. Turbidity above 4 NTU is visible to consumers.

E. coli or Thermotolerant Coliform Bacteria: Must not be detectable in any 100 ml sample. Their presence indicates faecal contamination.

Arsenic: Guideline value is 10 µg/L. Chronic exposure to arsenic in drinking water causes cancer of skin, lungs, bladder, and kidney.

Fluoride: Guideline value is 1.5 mg/L. Excessive fluoride causes dental and skeletal fluorosis.

Nitrate: Guideline value is 50 mg/L (as NO3). High nitrate levels can cause methemoglobinemia in bottle-fed infants.

Lead: Guideline value is 10 µg/L. Lead is toxic to the central and peripheral nervous system.`,
    metadata: { source: 'WHO Drinking Water Guidelines (4th Ed)', category: 'international_standards' }
  },
  {
    text: `WHO Recommendations for Water Treatment:

For microbiologically unsafe water:
- Boiling: Effective against all pathogens. Water should be brought to a rolling boil.
- Chlorination: Free chlorine residual of 0.5 mg/L after 30 minutes contact time.
- UV Treatment: Effective at adequate doses for bacteria, viruses, and protozoa.
- Membrane Filtration: RO membranes can remove virtually all pathogens.

For chemically contaminated water:
- Reverse Osmosis: Effective for removing dissolved salts, heavy metals, and most contaminants.
- Activated Carbon: Effective for organic chemicals and some metals.
- Ion Exchange: Effective for specific ions like nitrate, arsenic, fluoride.

Household Water Treatment Systems should be validated for performance claims.`,
    metadata: { source: 'WHO Drinking Water Guidelines', category: 'treatment_methods' }
  },

  // BIS IS 10500:2012
  {
    text: `BIS IS 10500:2012 - Indian Standard for Drinking Water Specification:

Acceptable and Permissible Limits:
- pH: 6.5-8.5 (Acceptable), No relaxation (Permissible)
- TDS: 500 mg/L (Acceptable), 2000 mg/L (Permissible)
- Total Hardness (as CaCO3): 200 mg/L (Acceptable), 600 mg/L (Permissible)
- Calcium (as Ca): 75 mg/L (Acceptable), 200 mg/L (Permissible)
- Magnesium (as Mg): 30 mg/L (Acceptable), 100 mg/L (Permissible)
- Chloride: 250 mg/L (Acceptable), 1000 mg/L (Permissible)
- Sulphate: 200 mg/L (Acceptable), 400 mg/L (Permissible)
- Iron: 0.3 mg/L (Acceptable), No relaxation
- Fluoride: 1.0 mg/L (Acceptable), 1.5 mg/L (Permissible)
- Nitrate: 45 mg/L (Acceptable), No relaxation
- Total Alkalinity: 200 mg/L (Acceptable), 600 mg/L (Permissible)
- Residual Chlorine: 0.2 mg/L (minimum)

Toxic Substances Limits:
- Arsenic: 0.01 mg/L (0.05 mg/L in absence of alternative)
- Cadmium: 0.003 mg/L
- Chromium: 0.05 mg/L
- Lead: 0.01 mg/L
- Mercury: 0.001 mg/L
- Selenium: 0.01 mg/L`,
    metadata: { source: 'BIS IS 10500:2012', category: 'indian_standards' }
  },

  // CGWB Reports
  {
    text: `Central Ground Water Board (CGWB) - Groundwater Quality in India:

Key Findings:
- 65% of India's drinking water is sourced from groundwater.
- High fluoride (>1.5 mg/L) affects 230 districts across 20 states.
- High arsenic (>0.01 mg/L) found in parts of West Bengal, Bihar, UP, Assam, Manipur, Jharkhand.
- High salinity affects coastal areas of Gujarat, Tamil Nadu, Andhra Pradesh.
- High iron content common in eastern and northeastern states.
- High nitrate levels in parts of Rajasthan, Maharashtra, Karnataka, Tamil Nadu.

State-wise Major Issues:
- Rajasthan: High TDS, fluoride, salinity in western districts. TDS often exceeds 3000 mg/L.
- West Bengal: Arsenic contamination in Gangetic plains, especially Murshidabad, Nadia, North 24 Parganas.
- Punjab/Haryana: High TDS, uranium contamination in some areas, pesticide residues.
- Gujarat: Salinity in coastal areas, fluoride in Mehsana, Banaskantha districts.
- Karnataka: Hard water in northern districts, high TDS in Kolar, Tumkur.
- Tamil Nadu: High TDS in southern districts, fluoride in Dharmapuri, Salem.
- Andhra Pradesh: Fluoride in Nalgonda, Prakasam districts.
- Maharashtra: High TDS and hardness in Vidarbha region.
- Delhi: High TDS, bacterial contamination in Yamuna floodplain areas.`,
    metadata: { source: 'CGWB Groundwater Quality Report', category: 'government_reports' }
  },

  // CPCB Reports
  {
    text: `Central Pollution Control Board (CPCB) - Water Quality Monitoring:

National Water Quality Monitoring Programme covers 4000+ stations across India.

Urban Water Quality Concerns:
- Industrial effluents contaminating water sources near cities.
- Untreated sewage discharge into rivers and lakes.
- Heavy metals (lead, chromium, mercury) near industrial zones.
- Pharmaceutical and chemical residues in some urban water sources.

River Water Quality:
- Yamuna in Delhi stretch: High BOD, coliform counts exceeding safe limits.
- Ganga: Improving but still high coliform counts in certain stretches.
- Sabarmati: Industrial pollution in Ahmedabad stretch.
- Musi River (Hyderabad): Severely polluted.

Groundwater Pollution:
- Ludhiana: Industrial pollutants in groundwater.
- Kanpur: Chromium contamination from tanneries.
- Vapi (Gujarat): Chemical industry pollution.

Recommended Treatment:
- Municipal water should undergo coagulation, sedimentation, filtration, and disinfection.
- For household use, RO+UV is recommended in areas with TDS >500 mg/L and microbial risk.`,
    metadata: { source: 'CPCB Water Quality Reports', category: 'government_reports' }
  },

  // Jal Shakti Ministry
  {
    text: `Ministry of Jal Shakti - Jal Jeevan Mission:

Objective: Provide safe and adequate drinking water through individual tap connections to all rural households by 2024.

Water Quality Issues Identified:
- 1.96 lakh habitations affected by quality issues
- Arsenic: 14,000+ habitations affected
- Fluoride: 25,000+ habitations affected
- Salinity: 17,000+ habitations affected
- Iron: 99,000+ habitations affected
- Nitrate: 6,000+ habitations affected
- Heavy metals: 4,000+ habitations affected

BIS 10500 Compliance:
- All drinking water supply schemes must meet IS 10500:2012 standards
- Regular testing through Water Quality Testing Laboratories (WQTLs)
- Community-level water testing through Field Test Kits (FTKs)

State Performance:
- Goa, Telangana, Haryana leading in tap water coverage
- Rajasthan, UP, West Bengal have largest number of quality-affected habitations`,
    metadata: { source: 'Ministry of Jal Shakti - Jal Jeevan Mission', category: 'government_reports' }
  },

  // Regional water quality data
  {
    text: `Regional Water Quality Data - Major Indian Cities:

Bengaluru:
- Primary source: Cauvery River (surface) and borewells (ground)
- Borewell TDS: 800-2000 mg/L, Cauvery: 200-400 mg/L
- Hardness: 300-800 mg/L in borewell, 150-250 mg/L in Cauvery
- Issues: Very hard borewell water, bacterial contamination in tanker water
- Recommendation: RO + UV + Softener for borewell, UV for Cauvery supply

Delhi:
- Primary source: Yamuna, Ganga Canal, groundwater
- TDS: 400-1500 mg/L (varies by area)
- Issues: High TDS, bacterial contamination, seasonal variation
- Recommendation: RO + UV + UF

Mumbai:
- Primary source: Lakes (Tulsi, Vihar, Powai, Bhatsa, Upper Vaitarna)
- TDS: 50-200 mg/L (relatively low)
- Issues: Pipeline contamination, seasonal turbidity
- Recommendation: UV + UF (RO not essential for most areas)

Chennai:
- Primary source: Desalination + groundwater + reservoirs
- TDS: 600-2500 mg/L in groundwater
- Issues: Very high TDS, salinity in coastal areas
- Recommendation: RO + UV + TDS controller

Kolkata:
- Primary source: Ganges river water treated by KMC
- TDS: 200-500 mg/L
- Issues: Arsenic in some areas, iron content, bacterial contamination
- Recommendation: RO + UV + Arsenic filter where applicable`,
    metadata: { source: 'Municipal Water Quality Reports - Compiled', category: 'regional_data' }
  },

  // Filtration technology guide
  {
    text: `Water Filtration Technology Guide for Indian Conditions:

Reverse Osmosis (RO):
- Removes 90-99% of TDS, heavy metals, dissolved salts
- Essential when TDS > 500 mg/L
- Produces waste water (typically 3:1 ratio)
- Membrane life: 2-3 years with proper maintenance
- Best for: High TDS, heavy metals, dissolved chemicals

UV (Ultraviolet) Purification:
- Kills 99.9% of bacteria, viruses, parasites
- Does not remove dissolved solids
- No chemical addition to water
- Requires electricity
- Best for: Microbially unsafe water with acceptable TDS

UF (Ultrafiltration):
- Removes bacteria, cysts, and suspended solids
- Works without electricity
- Does not remove dissolved solids
- Best for: Additional microbial safety layer

Water Softener:
- Uses ion exchange to remove calcium and magnesium
- Prevents scaling in pipes and appliances
- Protects RO membranes
- Best for: Very hard water (>300 mg/L as CaCO3)

Activated Carbon:
- Removes chlorine, organic compounds, bad taste/odor
- Does not remove dissolved minerals
- Best for: Improving taste and removing chemicals

Sediment Filter:
- Removes sand, rust, silt particles
- Usually first stage in multi-stage systems
- Best for: Turbid water with visible particles`,
    metadata: { source: 'Water Purification Technology Reference', category: 'technology_guide' }
  }
];
