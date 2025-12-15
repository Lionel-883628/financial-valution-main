// Mock data generator for the Investx Platform

export const generateMockCompanies = () => {
  const companies = [
    {
      id: 'company-1',
      email: 'masimba@company.com',
      password: 'password123',
      companyInfo: {
        name: 'Masimba Holdings Limited',
        industry: 'Construction',
        ticker: 'MSM',
        exchange: 'ZSE',
        country: 'Zimbabwe'
      },
      marketData: {
        sharePrice: '8.50',
        changeFromPreviousDay: '0.30',
        percentageChange: '3.66',
        prevClose: '8.20',
        week52Range: '5.20 - 9.80',
        marketCap: '13175000000'
      },
      rating: 8.5,
      financialData: [
        { name: 'Revenue', values: { '2019': '850000000', '2020': '900000000', '2021': '950000000', '2022': '1000000000', '2023': '1050000000' } },
        { name: 'Earnings before interest and tax (EBIT)', values: { '2019': '210000000', '2020': '225000000', '2021': '240000000', '2022': '255000000', '2023': '270000000' } },
        { name: 'EBITDA', values: { '2019': '250000000', '2020': '265000000', '2021': '280000000', '2022': '295000000', '2023': '310000000' } },
        { name: 'Net profit', values: { '2019': '180000000', '2020': '195000000', '2021': '210000000', '2022': '225000000', '2023': '240000000' } },
        { name: 'Equity', values: { '2019': '340000000', '2020': '360000000', '2021': '380000000', '2022': '400000000', '2023': '420000000' } },
        { name: 'Total assets', values: { '2019': '1200000000', '2020': '1300000000', '2021': '1400000000', '2022': '1500000000', '2023': '1600000000' } },
        { name: 'Long term debt', values: { '2019': '136000000', '2020': '144000000', '2021': '152000000', '2022': '160000000', '2023': '168000000' } },
        { name: 'Capex', values: { '2019': '85000000', '2020': '90000000', '2021': '95000000', '2022': '100000000', '2023': '105000000' } },
        { name: 'Free Cash Flow', values: { '2019': '75000000', '2020': '80000000', '2021': '85000000', '2022': '90000000', '2023': '95000000' } },
        { name: 'Issued Shares', values: { '2019': '135000000', '2020': '140000000', '2021': '145000000', '2022': '150000000', '2023': '155000000' } },
        { name: 'Tax Rate', values: { '2019': '25.00%', '2020': '25.50%', '2021': '26.00%', '2022': '26.50%', '2023': '27.00%' } }
      ],
      years: ['2019', '2020', '2021', '2022', '2023'],
      submittedAt: new Date('2024-01-15').toISOString(),
      lastUpdated: new Date('2024-01-20').toISOString()
    }
  ];

  return companies;
};

export const generateMockArticles = () => {
  const articles = [
    {
      id: 'article-1',
      companyId: 'company-1',
      title: 'Masimba Holdings Reports Strong Q4 Earnings, Exceeds Market Expectations',
      summary: 'Masimba Holdings Limited has reported exceptional fourth-quarter earnings, with revenue growth of 5.6% year-over-year. The construction company\'s strong performance is attributed to successful project completions and expansion into new markets.',
      content: 'Masimba Holdings Limited (ZSE: MSM) announced today that it has exceeded market expectations with its Q4 2023 financial results. The company reported revenue of ZWL 1.05 billion, representing a 5.6% increase compared to the same period last year. Net profit increased by 6.7% to ZWL 240 million, driven by improved operational efficiency and successful completion of several major infrastructure projects. The company\'s management remains optimistic about future growth prospects, citing a strong pipeline of projects and favorable market conditions in the construction sector.',
      author: 'Financial Research Team',
      publishedAt: new Date('2024-01-20').toISOString(),
      category: 'Earnings'
    },
    {
      id: 'article-2',
      companyId: 'company-1',
      title: 'Masimba Holdings Secures ZWL 500 Million Infrastructure Contract',
      summary: 'The company has been awarded a major infrastructure development contract worth ZWL 500 million, expected to significantly boost revenue over the next 18 months.',
      content: 'Masimba Holdings has secured a significant infrastructure development contract valued at ZWL 500 million. The project involves the construction of critical transportation infrastructure and is expected to commence in Q2 2024. This contract represents one of the largest single-project awards in the company\'s history and is expected to contribute substantially to revenue growth over the next 18 months. The project aligns with the company\'s strategic focus on large-scale infrastructure development.',
      author: 'Corporate News',
      publishedAt: new Date('2024-01-15').toISOString(),
      category: 'Corporate'
    },
    {
      id: 'article-3',
      companyId: 'company-1',
      title: 'Masimba Holdings Announces Strategic Expansion in Infrastructure Projects',
      summary: 'Masimba Holdings Limited has unveiled plans to invest ZWL 15 billion in expanding its infrastructure capabilities over the next five years, marking a significant shift in the company\'s strategic direction.',
      content: 'Masimba Holdings Limited (ZSE: MSM) has announced a major strategic initiative to invest ZWL 15 billion in expanding its infrastructure capabilities over the next five years. This represents a significant expansion in the company\'s focus towards large-scale infrastructure solutions. The investment will include new construction equipment, project development capabilities, and market expansion initiatives. The company aims to increase its market share by 30% by 2030 while maintaining its position as a leading construction company in Zimbabwe.',
      author: 'Energy Sector Analyst',
      publishedAt: new Date('2024-01-18').toISOString(),
      category: 'Strategy'
    },
    {
      id: 'article-4',
      companyId: 'company-1',
      title: 'Masimba Holdings Expands Construction Operations Across Zimbabwe',
      summary: 'Masimba Holdings has announced the expansion of its construction operations to 15 additional projects across Zimbabwe, strengthening its position as a leading infrastructure provider in the country.',
      content: 'Masimba Holdings Limited (ZSE: MSM) has announced a major expansion of its construction operations, bringing quality infrastructure development to 15 additional projects across Zimbabwe. This expansion represents an investment of over ZWL 8 billion and is expected to significantly enhance the company\'s competitive position in the construction market. The rollout is scheduled to be completed by the end of 2024, providing critical infrastructure development across the country.',
      author: 'Technology Reporter',
      publishedAt: new Date('2024-01-19').toISOString(),
      category: 'Technology'
    },
    {
      id: 'article-5',
      companyId: 'company-1',
      title: 'Masimba Holdings Reports Record Quarterly Profits',
      summary: 'Masimba Holdings achieved record-breaking profits during the quarter, with net income increasing by 18% compared to the previous year.',
      content: 'Masimba Holdings Limited (ZSE: MSM) has reported exceptional performance during the quarter, with net income increasing by 18% compared to the previous year. The construction company completed over 25 major projects during the period, with strong performance across all business segments. The company\'s project management capabilities also saw significant improvement, with project completion rates increasing by 45% year-over-year. This strong performance reflects the company\'s effective operational strategies and strong market position.',
      author: 'Retail Analyst',
      publishedAt: new Date('2024-01-17').toISOString(),
      category: 'Sales'
    },
    {
      id: 'article-6',
      companyId: 'company-1',
      title: 'Masimba Holdings Maintains Strong Market Position',
      summary: 'Masimba Holdings Limited has maintained its strong market position with consistent revenue growth, well above industry averages, demonstrating construction sector resilience.',
      content: 'Masimba Holdings Limited (ZSE: MSM) has reported a strong market position with consistent revenue growth of 3.2%, significantly above the industry average. This strong performance provides the construction company with flexibility to pursue expansion opportunities while maintaining financial stability. The company\'s diversified project portfolio, spanning infrastructure, commercial, and residential construction, has contributed to its resilient performance in a challenging economic environment.',
      author: 'Banking Analyst',
      publishedAt: new Date('2024-01-16').toISOString(),
      category: 'Financials'
    }
  ];

  return articles;
};

export const initializeMockData = () => {
  // Check if data already exists
  const existingCompanies = localStorage.getItem('companies');
  if (existingCompanies && JSON.parse(existingCompanies).length > 0) {
    console.log('Mock data already exists. Skipping initialization.');
    return;
  }

  // Generate and store companies
  const companies = generateMockCompanies();
  localStorage.setItem('companies', JSON.stringify(companies));
  console.log(`✅ Initialized ${companies.length} mock companies`);

  // Generate and store articles
  const articles = generateMockArticles();
  localStorage.setItem('articles', JSON.stringify(articles));
  console.log(`✅ Initialized ${articles.length} mock articles`);

  // Initialize empty watchlist
  if (!localStorage.getItem('watchlist')) {
    localStorage.setItem('watchlist', JSON.stringify(['company-1', 'company-3']));
    console.log('✅ Initialized watchlist with sample companies');
  }

  console.log('🎉 Mock data initialization complete!');
};

