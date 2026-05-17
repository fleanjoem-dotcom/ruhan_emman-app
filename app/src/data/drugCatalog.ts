export interface Drug {
  name: string;
  commonDosage: string;
  routes: string[];
  frequencies: string[];
}

export interface DrugCategory {
  category: string;
  color: string;
  drugs: Drug[];
}

export const DRUG_CATALOG: DrugCategory[] = [
  {
    category: 'Antibiotics',
    color: 'text-green-300 bg-green-500/10 border-green-500/30',
    drugs: [
      { name: 'Amoxicillin', commonDosage: '500mg', routes: ['Oral'], frequencies: ['TID', 'BID'] },
      { name: 'Azithromycin', commonDosage: '250mg', routes: ['Oral', 'IV'], frequencies: ['OD', 'BID'] },
      { name: 'Ciprofloxacin', commonDosage: '500mg', routes: ['Oral', 'IV'], frequencies: ['BID'] },
      { name: 'Metronidazole', commonDosage: '500mg', routes: ['Oral', 'IV'], frequencies: ['TID', 'BID'] },
      { name: 'Cephalexin', commonDosage: '500mg', routes: ['Oral'], frequencies: ['QID', 'TID'] },
      { name: 'Doxycycline', commonDosage: '100mg', routes: ['Oral', 'IV'], frequencies: ['BID', 'OD'] },
      { name: 'Clindamycin', commonDosage: '300mg', routes: ['Oral', 'IV'], frequencies: ['TID', 'QID'] },
      { name: 'Meropenem', commonDosage: '1g', routes: ['IV'], frequencies: ['Q8H', 'TID'] },
      { name: 'Piperacillin-Tazobactam', commonDosage: '4.5g', routes: ['IV'], frequencies: ['Q6H', 'Q8H'] },
      { name: 'Vancomycin', commonDosage: '1g', routes: ['IV'], frequencies: ['BID', 'Q12H'] },
    ],
  },
  {
    category: 'Analgesics / Pain Relief',
    color: 'text-orange-300 bg-orange-500/10 border-orange-500/30',
    drugs: [
      { name: 'Paracetamol (Acetaminophen)', commonDosage: '500mg', routes: ['Oral', 'IV'], frequencies: ['Q4H', 'Q6H', 'PRN'] },
      { name: 'Ibuprofen', commonDosage: '400mg', routes: ['Oral'], frequencies: ['TID', 'PRN'] },
      { name: 'Aspirin', commonDosage: '325mg', routes: ['Oral'], frequencies: ['OD', 'BID'] },
      { name: 'Tramadol', commonDosage: '50mg', routes: ['Oral', 'IV'], frequencies: ['Q6H', 'PRN'] },
      { name: 'Morphine Sulfate', commonDosage: '5mg', routes: ['IV', 'IM'], frequencies: ['Q4H', 'PRN'] },
      { name: 'Codeine', commonDosage: '30mg', routes: ['Oral'], frequencies: ['Q4H', 'PRN'] },
      { name: 'Ketorolac', commonDosage: '30mg', routes: ['IV', 'IM'], frequencies: ['Q6H', 'PRN'] },
      { name: 'Celecoxib', commonDosage: '200mg', routes: ['Oral'], frequencies: ['OD', 'BID'] },
    ],
  },
  {
    category: 'Cardiovascular',
    color: 'text-red-300 bg-red-500/10 border-red-500/30',
    drugs: [
      { name: 'Amlodipine', commonDosage: '5mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Atenolol', commonDosage: '50mg', routes: ['Oral'], frequencies: ['OD', 'BID'] },
      { name: 'Metoprolol', commonDosage: '25mg', routes: ['Oral', 'IV'], frequencies: ['BID', 'OD'] },
      { name: 'Lisinopril', commonDosage: '10mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Losartan', commonDosage: '50mg', routes: ['Oral'], frequencies: ['OD', 'BID'] },
      { name: 'Furosemide', commonDosage: '40mg', routes: ['Oral', 'IV'], frequencies: ['OD', 'BID'] },
      { name: 'Digoxin', commonDosage: '0.25mg', routes: ['Oral', 'IV'], frequencies: ['OD'] },
      { name: 'Nitroglycerin', commonDosage: '0.4mg', routes: ['Sublingual', 'IV'], frequencies: ['PRN', 'Q5min'] },
      { name: 'Atorvastatin', commonDosage: '20mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Carvedilol', commonDosage: '6.25mg', routes: ['Oral'], frequencies: ['BID'] },
    ],
  },
  {
    category: 'Anticoagulants',
    color: 'text-purple-300 bg-purple-500/10 border-purple-500/30',
    drugs: [
      { name: 'Heparin', commonDosage: '5000 units', routes: ['IV', 'SC'], frequencies: ['Q8H', 'Q12H', 'Infusion'] },
      { name: 'Warfarin', commonDosage: '5mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Enoxaparin (Clexane)', commonDosage: '40mg', routes: ['SC'], frequencies: ['OD', 'BID'] },
      { name: 'Rivaroxaban', commonDosage: '20mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Apixaban', commonDosage: '5mg', routes: ['Oral'], frequencies: ['BID'] },
    ],
  },
  {
    category: 'Respiratory',
    color: 'text-blue-300 bg-blue-500/10 border-blue-500/30',
    drugs: [
      { name: 'Salbutamol (Albuterol)', commonDosage: '2.5mg', routes: ['Nebulization', 'Inhaler'], frequencies: ['Q4H', 'PRN'] },
      { name: 'Ipratropium', commonDosage: '0.5mg', routes: ['Nebulization', 'Inhaler'], frequencies: ['Q6H', 'TID'] },
      { name: 'Fluticasone', commonDosage: '250mcg', routes: ['Inhaler'], frequencies: ['BID'] },
      { name: 'Montelukast', commonDosage: '10mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Theophylline', commonDosage: '200mg', routes: ['Oral', 'IV'], frequencies: ['BID', 'OD'] },
      { name: 'Budesonide', commonDosage: '200mcg', routes: ['Inhaler', 'Nebulization'], frequencies: ['BID'] },
    ],
  },
  {
    category: 'Gastrointestinal',
    color: 'text-yellow-300 bg-yellow-500/10 border-yellow-500/30',
    drugs: [
      { name: 'Omeprazole', commonDosage: '20mg', routes: ['Oral', 'IV'], frequencies: ['OD', 'BID'] },
      { name: 'Pantoprazole', commonDosage: '40mg', routes: ['Oral', 'IV'], frequencies: ['OD', 'BID'] },
      { name: 'Ondansetron', commonDosage: '4mg', routes: ['Oral', 'IV'], frequencies: ['Q8H', 'PRN'] },
      { name: 'Metoclopramide', commonDosage: '10mg', routes: ['Oral', 'IV'], frequencies: ['TID', 'PRN'] },
      { name: 'Loperamide', commonDosage: '2mg', routes: ['Oral'], frequencies: ['Q6H', 'PRN'] },
      { name: 'Lactulose', commonDosage: '30ml', routes: ['Oral'], frequencies: ['BID', 'TID'] },
      { name: 'Ranitidine', commonDosage: '150mg', routes: ['Oral', 'IV'], frequencies: ['BID'] },
    ],
  },
  {
    category: 'Endocrine / Diabetes',
    color: 'text-pink-300 bg-pink-500/10 border-pink-500/30',
    drugs: [
      { name: 'Regular Insulin', commonDosage: '10 units', routes: ['SC', 'IV'], frequencies: ['AC', 'PRN', 'Sliding Scale'] },
      { name: 'NPH Insulin', commonDosage: '10 units', routes: ['SC'], frequencies: ['BID', 'OD'] },
      { name: 'Metformin', commonDosage: '500mg', routes: ['Oral'], frequencies: ['BID', 'TID'] },
      { name: 'Glibenclamide', commonDosage: '5mg', routes: ['Oral'], frequencies: ['OD', 'BID'] },
      { name: 'Glipizide', commonDosage: '5mg', routes: ['Oral'], frequencies: ['OD', 'BID'] },
      { name: 'Levothyroxine', commonDosage: '50mcg', routes: ['Oral'], frequencies: ['OD'] },
    ],
  },
  {
    category: 'Steroids / Anti-inflammatory',
    color: 'text-amber-300 bg-amber-500/10 border-amber-500/30',
    drugs: [
      { name: 'Prednisolone', commonDosage: '40mg', routes: ['Oral'], frequencies: ['OD', 'BID'] },
      { name: 'Dexamethasone', commonDosage: '8mg', routes: ['Oral', 'IV'], frequencies: ['OD', 'BID'] },
      { name: 'Hydrocortisone', commonDosage: '100mg', routes: ['IV', 'IM'], frequencies: ['Q8H', 'TID'] },
      { name: 'Methylprednisolone', commonDosage: '125mg', routes: ['IV'], frequencies: ['Q6H', 'OD'] },
    ],
  },
  {
    category: 'Neurological',
    color: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/30',
    drugs: [
      { name: 'Phenytoin', commonDosage: '100mg', routes: ['Oral', 'IV'], frequencies: ['TID', 'BID'] },
      { name: 'Carbamazepine', commonDosage: '200mg', routes: ['Oral'], frequencies: ['BID', 'TID'] },
      { name: 'Valproic Acid', commonDosage: '500mg', routes: ['Oral', 'IV'], frequencies: ['BID', 'TID'] },
      { name: 'Levodopa/Carbidopa', commonDosage: '100/25mg', routes: ['Oral'], frequencies: ['TID', 'QID'] },
      { name: 'Gabapentin', commonDosage: '300mg', routes: ['Oral'], frequencies: ['TID', 'BID'] },
    ],
  },
  {
    category: 'Psychiatric / Sedatives',
    color: 'text-violet-300 bg-violet-500/10 border-violet-500/30',
    drugs: [
      { name: 'Diazepam', commonDosage: '5mg', routes: ['Oral', 'IV'], frequencies: ['BID', 'PRN'] },
      { name: 'Lorazepam', commonDosage: '2mg', routes: ['Oral', 'IV'], frequencies: ['Q6H', 'PRN'] },
      { name: 'Haloperidol', commonDosage: '5mg', routes: ['Oral', 'IV', 'IM'], frequencies: ['BID', 'PRN'] },
      { name: 'Risperidone', commonDosage: '2mg', routes: ['Oral'], frequencies: ['BID', 'OD'] },
      { name: 'Fluoxetine', commonDosage: '20mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Sertraline', commonDosage: '50mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Midazolam', commonDosage: '5mg', routes: ['IV', 'IM'], frequencies: ['PRN', 'Infusion'] },
    ],
  },
  {
    category: 'Vitamins & Supplements',
    color: 'text-teal-300 bg-teal-500/10 border-teal-500/30',
    drugs: [
      { name: 'Vitamin C (Ascorbic Acid)', commonDosage: '500mg', routes: ['Oral', 'IV'], frequencies: ['OD', 'BID'] },
      { name: 'Vitamin D3', commonDosage: '1000IU', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Folic Acid', commonDosage: '5mg', routes: ['Oral'], frequencies: ['OD'] },
      { name: 'Ferrous Sulfate', commonDosage: '325mg', routes: ['Oral'], frequencies: ['OD', 'BID'] },
      { name: 'Calcium Carbonate', commonDosage: '500mg', routes: ['Oral'], frequencies: ['BID', 'TID'] },
      { name: 'Potassium Chloride', commonDosage: '600mg', routes: ['Oral', 'IV'], frequencies: ['BID', 'TID'] },
      { name: 'Magnesium Sulfate', commonDosage: '2g', routes: ['IV'], frequencies: ['OD', 'PRN'] },
    ],
  },
  {
    category: 'Antivirals / Antifungals',
    color: 'text-cyan-300 bg-cyan-500/10 border-cyan-500/30',
    drugs: [
      { name: 'Acyclovir', commonDosage: '400mg', routes: ['Oral', 'IV'], frequencies: ['TID', 'Q8H'] },
      { name: 'Oseltamivir (Tamiflu)', commonDosage: '75mg', routes: ['Oral'], frequencies: ['BID'] },
      { name: 'Fluconazole', commonDosage: '150mg', routes: ['Oral', 'IV'], frequencies: ['OD'] },
      { name: 'Clotrimazole', commonDosage: '1%', routes: ['Topical'], frequencies: ['BID', 'TID'] },
    ],
  },
];
