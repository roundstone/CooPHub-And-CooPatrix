import type {
  KadunaCooperativeMember,
  KadunaLoanRecord,
  KadunaSavingsTransaction,
} from './use-kaduna-demo-store';

const FIRST_NAMES_MALE = [
  'Ibrahim',
  'Suleiman',
  'Usman',
  'Abubakar',
  'Haruna',
  'Yakubu',
  'Garba',
  'Danladi',
  'Bashir',
  'Luka',
  'Bitrus',
  'Ismail',
  'Tukur',
  'Lawal',
  'Murtala',
];

const FIRST_NAMES_FEMALE = [
  'Zainab',
  'Fatima',
  'Hauwa',
  'Maryam',
  'Hadiza',
  'Rahmatu',
  'Halima',
  'Asmau',
  'Saratu',
  'Deborah',
  'Esther',
  'Bilkisu',
  'Safiya',
  'Rukayya',
  'Nafisa',
];

const SURNAMES = [
  'Abdulkadir',
  'Shehu',
  'Danjuma',
  'Mohammed',
  'Bako',
  'Sani',
  'Aliyu',
  'Gambo',
  'Nuhu',
  'Kure',
  'Jibrin',
  'Tanimu',
  'Hassan',
  'Bala',
  'Audu',
  'Yusuf',
];

const WARDS_AND_LGAS = [
  { wardName: 'Unguwan Rimi', lgaName: 'Kaduna North' },
  { wardName: 'Kawo', lgaName: 'Kaduna North' },
  { wardName: 'Barnawa', lgaName: 'Kaduna South' },
  { wardName: 'Sabon Tasha', lgaName: 'Chikun' },
  { wardName: 'Samaru', lgaName: 'Sabon Gari' },
  { wardName: 'Tudun Wada', lgaName: 'Kaduna South' },
  { wardName: 'Narayi', lgaName: 'Chikun' },
  { wardName: 'Kafanchan A', lgaName: 'Jema’a' },
];

const OCCUPATIONS = [
  'Irrigated Maize & Rice Farmer',
  'Poultry & Layer Egg Producer',
  'Ginger & Turmeric Outgrower',
  'Dairy & Small Ruminant Keeper',
  'Agro-Commodity Trader & Aggregator',
  'Soybean & Groundnut Oil Processor',
  'Horticulture & Greenhouse Grower',
  'Grain Storage & Mill Operator',
];

const TARGET_GOALS = [
  'Dry-Season Solar Irrigation Pump Target Savings',
  'Fertilizer & Certified Seed Stocking Goal',
  'Poultry Brooder & Feed Mill Target Savings',
  'Produce Aggregation & Cold-Chain Goal',
];

const CHANNELS: KadunaSavingsTransaction['channel'][] = [
  'Bank Transfer',
  'Counter Cash',
  'Salary Deduction',
];

export function buildSeededMembers(
  baseMembers: KadunaCooperativeMember[],
): KadunaCooperativeMember[] {
  const result: KadunaCooperativeMember[] = [...baseMembers];

  for (let idx = baseMembers.length + 1; idx <= 120; idx += 1) {
    const padded = String(idx).padStart(3, '0');
    const isFemale = idx % 2 === 0;
    const gender: 'Male' | 'Female' = isFemale ? 'Female' : 'Male';
    const firstNames = isFemale ? FIRST_NAMES_FEMALE : FIRST_NAMES_MALE;
    const firstName = firstNames[idx % firstNames.length];
    const surname = SURNAMES[(idx * 3) % SURNAMES.length];
    const prefix = isFemale ? 'Hajiya' : 'Mallam';
    const fullName = `${prefix} ${firstName} ${surname}`;
    const location = WARDS_AND_LGAS[idx % WARDS_AND_LGAS.length];

    const sharesSubscribedCount = 60 + ((idx * 15) % 140);
    const shareCapitalNaira = sharesSubscribedCount * 1000;
    const regularSavingsBalanceNaira = 180000 + ((idx * 45000) % 620000);
    const targetSavingsBalanceNaira = 85000 + ((idx * 25000) % 315000);

    // ~35% of generated members carry an active disbursed loan
    const hasActiveLoan = idx % 3 === 0;
    const activeLoanBalanceNaira = hasActiveLoan
      ? 150000 + ((idx * 50000) % 450000)
      : 0;

    const slug = `${firstName.toLowerCase()}.${surname.toLowerCase()}.${idx}`;

    result.push({
      id: `MEM-KD-${padded}`,
      memberNumber: `ZSM-2026-${padded}`,
      fullName,
      gender,
      phone: `+234 80${(idx % 7) + 2} ${String(100 + ((idx * 17) % 899))} ${String(1000 + ((idx * 73) % 8999))}`,
      email: `${slug}@zazzausunrise.org.ng`,
      wardName: location.wardName,
      lgaName: location.lgaName,
      occupation: OCCUPATIONS[idx % OCCUPATIONS.length],
      nationalIdNin: `${40000000000 + idx * 918273}`,
      bvnMasked: `22${String(10 + (idx % 89))}••••${String(100 + ((idx * 13) % 899))}`,
      joinedDate: `202${1 + (idx % 5)}-${String(1 + (idx % 11)).padStart(2, '0')}-${String(10 + (idx % 18)).padStart(2, '0')}`,
      kycStatus: 'Verified',
      entranceFeePaidNaira: 5000,
      sharesSubscribedCount,
      shareCapitalNaira,
      regularSavingsBalanceNaira,
      targetSavingsBalanceNaira,
      targetSavingsGoalName: TARGET_GOALS[idx % TARGET_GOALS.length],
      targetSavingsGoalAmountNaira: targetSavingsBalanceNaira + 150000,
      activeLoanBalanceNaira,
      nextOfKinName: `${isFemale ? 'Mallam' : 'Mrs.'} ${SURNAMES[(idx + 5) % SURNAMES.length]} ${surname}`,
      nextOfKinRelationship: idx % 4 === 0 ? 'Sibling' : 'Spouse',
      nextOfKinPhone: `+234 80${((idx + 2) % 7) + 2} ${String(200 + ((idx * 19) % 799))} ${String(2000 + ((idx * 59) % 7999))}`,
    });
  }

  return result;
}

export function buildSeededSavingsTransactions(
  baseTransactions: KadunaSavingsTransaction[],
  members: KadunaCooperativeMember[],
): KadunaSavingsTransaction[] {
  const result: KadunaSavingsTransaction[] = [...baseTransactions];

  // Generate reconciled deposit transactions for members 5..120
  for (let i = 4; i < members.length; i += 1) {
    const m = members[i];
    const txNum = i + 1;
    const isTarget = i % 4 === 0;
    const amount = isTarget
      ? Math.min(m.targetSavingsBalanceNaira, 25000 + ((i * 5000) % 75000))
      : Math.min(m.regularSavingsBalanceNaira, 30000 + ((i * 5000) % 90000));

    result.push({
      id: `SAV-TX-${String(txNum).padStart(3, '0')}`,
      reference: `DEP-KD-2026-${9011 + txNum}`,
      memberId: m.id,
      memberName: m.fullName,
      memberNumber: m.memberNumber,
      accountType: isTarget
        ? 'Target Savings (Dry-Season Inputs)'
        : 'Regular Compulsory Savings',
      transactionType: 'Deposit',
      channel: CHANNELS[i % CHANNELS.length],
      amountNaira: amount,
      runningBalanceNaira: isTarget
        ? m.targetSavingsBalanceNaira
        : m.regularSavingsBalanceNaira,
      narration: isTarget
        ? `Scheduled contribution to ${m.targetSavingsGoalName}`
        : 'November 2026 monthly compulsory thrift savings deposit',
      postedBy:
        i % 3 === 2
          ? 'Payroll Engine (Coopatrix)'
          : 'Mr. Yohanna Auta (Treasurer)',
      postedAt: `2026-11-${String(1 + (i % 28)).padStart(2, '0')}T10:${String(10 + (i % 45)).padStart(2, '0')}:00Z`,
    });
  }

  return result;
}

export function buildSeededLoans(
  baseLoans: KadunaLoanRecord[],
  members: KadunaCooperativeMember[],
): KadunaLoanRecord[] {
  const result: KadunaLoanRecord[] = [...baseLoans];
  const baseMemberIds = new Set(baseLoans.map((l) => l.memberId));

  let seq = baseLoans.length + 1;
  for (let i = 0; i < members.length; i += 1) {
    const m = members[i];
    if (m.activeLoanBalanceNaira <= 0 || baseMemberIds.has(m.id)) continue;

    const principal = m.activeLoanBalanceNaira;
    const interest = Math.round(principal * 0.06);
    const totalRepayable = principal + interest;
    const monthlyPrincipal = Math.round(principal / 6);
    const monthlyInterest = Math.round(interest / 6);
    const g1 = members[(i + 1) % members.length];
    const g2 = members[(i + 2) % members.length];

    result.push({
      id: `LN-KD-2026-${String(seq).padStart(3, '0')}`,
      loanNumber: `ZSM-LN-2026-${String(40 + seq).padStart(3, '0')}`,
      memberId: m.id,
      memberName: m.fullName,
      memberNumber: m.memberNumber,
      productName: 'Dry-Season Agro-Input & Irrigation Facility',
      purpose: `${m.occupation} working capital & seasonal input expansion in ${m.lgaName}`,
      principalAmountNaira: principal,
      annualInterestRatePercent: 12,
      tenorMonths: 6,
      totalInterestNaira: interest,
      totalRepayableNaira: totalRepayable,
      amountPaidNaira: 0,
      outstandingBalanceNaira: principal,
      status: 'Disbursed & Active',
      guarantorOneName: `${g1.fullName} (${g1.memberNumber})`,
      guarantorTwoName: `${g2.fullName} (${g2.memberNumber})`,
      appliedAt: '2026-10-12T09:00:00Z',
      approvedAt: '2026-10-16T14:00:00Z',
      disbursedAt: '2026-10-18T11:00:00Z',
      schedule: Array.from({ length: 6 }, (_, idx) => ({
        installmentNumber: idx + 1,
        dueDate: `2026-${String(12 - (idx === 0 ? 0 : 0)).padStart(2, '0')}-18`,
        principalNaira: monthlyPrincipal,
        interestNaira: monthlyInterest,
        totalInstallmentNaira: monthlyPrincipal + monthlyInterest,
        status: idx === 0 ? 'Due Next' : 'Upcoming',
      })),
    });
    seq += 1;
  }

  return result;
}

export function computeReconciledCooperativeTotals(
  members: KadunaCooperativeMember[],
) {
  const maleMembers = members.filter((m) => m.gender === 'Male').length;
  const femaleMembers = members.filter((m) => m.gender === 'Female').length;
  const totalMembers = members.length;
  const shareCapitalNaira = members.reduce(
    (sum, m) => sum + m.shareCapitalNaira,
    0,
  );
  const totalSavingsNaira = members.reduce(
    (sum, m) =>
      sum + m.regularSavingsBalanceNaira + m.targetSavingsBalanceNaira,
    0,
  );
  const activeLoanPortfolioNaira = members.reduce(
    (sum, m) => sum + m.activeLoanBalanceNaira,
    0,
  );

  return {
    maleMembers,
    femaleMembers,
    totalMembers,
    shareCapitalNaira,
    totalSavingsNaira,
    activeLoanPortfolioNaira,
  };
}
