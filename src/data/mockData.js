export const AUTH_HERO_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBPSYZrPA_IdOUvPjxHDUTvBlyN8_ORGaFLnFa0_o1ZKKAQbQXw1rhvACjcfz2AC9q7H-n_Sfvf5rtpjauz8hGaOneGrYPpSB7i3Q2WTO7mYGEoX9CqD7GMX8u79FrE_pWGV_CtNvnqX28AG-mdYJbR-K4QmLc-zLRHK_4IHlQSsuM04URYUxU3Zom51vT4aOiWPlEk37I2xOhxezS_hRxTdaVHNRdGEr10MXihg-hsdNeokUh5qV_nfA'

export const FALLBACK_DISH_IMAGE =
  'https://lh3.googleusercontent.com/aida/ALJJyrAfFQs_4liabYzoyoXcsck7vM6O2aToURn-ZUQgQjDToMLBQJuagURyScVPdKCHrrbeXpZfbnA1rcVuiHM9yTORgW9NQyq-ek2KdoM_NJFeqTpdFvogC60oDpzhXZgBf801QlDUO-5gAybjMe9jzanzPDKc-xqA3K7lPiarHQxRTHa4VQS_8YwHsu2feiMfw5-oQ-e2jpMqFGByBEhzHZ50YHlLrdQGhUPcBJ3mC_py3s2hYzJ0'

export const INITIAL_CATEGORIES = [
  { id: 1, type_name: 'Burgers' },
  { id: 2, type_name: 'Pizza' },
  { id: 3, type_name: 'Pasta' },
  { id: 4, type_name: 'Salads' },
  { id: 5, type_name: 'Drinks' },
  { id: 6, type_name: 'Desserts' },
]

export const INITIAL_DISHES = [
  {
    id: 1,
    name: 'Truffle Smash Burger',
    category: 1,
    price: 16.5,
    is_available: true,
    description:
      'Double seared wagyu beef patties layered with aged sharp cheddar, caramelized shallots, crisp little gem lettuce, and black truffle aioli on a toasted house brioche bun.',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrAfFQs_4liabYzoyoXcsck7vM6O2aToURn-ZUQgQjDToMLBQJuagURyScVPdKCHrrbeXpZfbnA1rcVuiHM9yTORgW9NQyq-ek2KdoM_NJFeqTpdFvogC60oDpzhXZgBf801QlDUO-5gAybjMe9jzanzPDKc-xqA3K7lPiarHQxRTHa4VQS_8YwHsu2feiMfw5-oQ-e2jpMqFGByBEhzHZ50YHlLrdQGhUPcBJ3mC_py3s2hYzJ0',
  },
  {
    id: 2,
    name: 'Wood-Fired Margherita',
    category: 2,
    price: 18.0,
    is_available: true,
    description:
      '48-hour fermented sourdough crust blistered in our oak-fired oven with crushed San Marzano tomatoes, fresh fior di latte mozzarella, cold-pressed olive oil, and sweet basil.',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBaeJzTpvu4BGdTjMpGPIcH9wSZgHA0-wKpS2_8wsGqsHKutxluxwMdFXuqOZed_pvvtnJeKltbV5-CpQqJ3kWR-PeBM3XQaQP89uj9p5xQmNqOSdMw2R1afjHl9Thc2s3IM-_0uwCrwor6s5WyHTofIjG_wIKb7WQXg7l2DfZNYfcsKvMQYYSWdemaTFuKCz3IfwZUD1mJkOrAFZa_6klGOPu8-243x7tmixIg6IqrmOiynF4',
  },
  {
    id: 3,
    name: 'Truffle Rigatoni',
    category: 3,
    price: 19.5,
    is_available: true,
    description:
      'Bronze-die artisanal rigatoni tossed in a velvety Parmigiano-Reggiano cream sauce with shaved black winter truffle and freshly cracked Tellicherry pepper.',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrA8FPuypqyHkwxM89AAZ6Hkl7nHTsV-IEysZs40l6RGrFTyf4FZFH7mkvIGHRTbdvWahVson9jWCmv0YZVnznkFFZEDDqaaTvlJOPGHM6r98bhHsFPDfbhyX9QSgEanfxE1E9157KPeuC_cVjviyhIVIbqoL1XgP0e5WQF7umxt9vResNnwRk4QM76pGO4QotMCuvRXtATJkiqor7BHCbxxtVLGPZnThGc0it3t0nqb4_f89EA',
  },
  {
    id: 4,
    name: 'Harvest Grain Bowl',
    category: 4,
    price: 14.0,
    is_available: true,
    description:
      'Warm farro and quinoa topped with maple-roasted sweet potato, sliced avocado, charred broccolini, toasted pumpkin seeds, and lemon tahini dressing.',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBCC4bn5D9EAfg57SHGj5BJsFPNB1R2IJCcwuQhAvSVanFaNAQ2CGPMKSjSThScPuzW-mT9UPzThUHuS_gMgWV23xAmsAt2BWOMPWi1022mgfzEfSG4hEQdCiD65YYQNVXa-CN6snk-Y3F4N05oyXlzaz_yPE7p4Cj66BPBmichUexL9VzAWX3JzCCypzSsnFBmvLHhWt6nTG-HQWAek8V1ithwgKyYA4Bkn2Ei9pefq0cGcg',
  },
  {
    id: 5,
    name: 'Blood Orange Spritz',
    category: 5,
    price: 7.5,
    is_available: true,
    description:
      'House-pressed Sicilian blood orange juice over crystal ice with sparkling mineral water and a charred rosemary sprig.',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrC9XpUDf5IjwBveKAxP-fxhzq1NRxzyTswSj2AfGIUJ9wHr5v0JqI5_GkoCz1bRGtVDQeDI9l_cQuEBgLloqsWla5LsU8Jrf88eue3WXb3e86cuF751JikjlcJE-P9RjZ7oeLlIHwCwjeycJXWJ1xkumsvQ6u2wLxGtdRFYSX6kJY-lMeP0TwcikflTcLaSGe9X2ERLJSteDeQiAE_sMGkCjvYohkXRG6sfh8rvOKBfRjRqtcs',
  },
  {
    id: 6,
    name: 'Basque Burnt Cheesecake',
    category: 6,
    price: 11.0,
    is_available: true,
    description:
      'Rich, custard-soft vanilla bean cheesecake baked at high heat for a deeply caramelized crust, served with fresh seasonal berries.',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrAaavADFMZqzvxnH3zwAIjVVvC0fgtmGlG8HX5lE93kG-1tUcmKT7pqVYp2pc2iFANswo8MOy4zbDuy7N-hNxvlS9dPfdGqpV9gVZQZ690dpw1RV3elxDGi7jbjAhCT88RbeK07wZ1FSSrLaZVDgwgs37hHJKHeb_89vTOZEBxGV-R4HelQIsot9kwkG-9cmjPv8nRZRDniDuZKNJwJb5_0rphephqR1mz8rYtfcvu-TCFr1SXqVg',
  },
  {
    id: 7,
    name: 'Crispy Hot Honey Chicken Burger',
    category: 1,
    price: 15.0,
    is_available: true,
    description:
      'Buttermilk-brined chicken thigh glazed with wildflower chili honey, dill pickles, and fennel slaw on brioche.',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrAfFQs_4liabYzoyoXcsck7vM6O2aToURn-ZUQgQjDToMLBQJuagURyScVPdKCHrrbeXpZfbnA1rcVuiHM9yTORgW9NQyq-ek2KdoM_NJFeqTpdFvogC60oDpzhXZgBf801QlDUO-5gAybjMe9jzanzPDKc-xqA3K7lPiarHQxRTHa4VQS_8YwHsu2feiMfw5-oQ-e2jpMqFGByBEhzHZ50YHlLrdQGhUPcBJ3mC_py3s2hYzJ0',
  },
  {
    id: 8,
    name: 'Burrata & Prosciutto Pizza',
    category: 2,
    price: 21.0,
    is_available: true,
    description:
      'Creamy Pugliese burrata, 18-month prosciutto di Parma, baby arugula, and aged balsamic glaze on wood-fired crust.',
    img: 'https://lh3.googleusercontent.com/aida/ALJJyrBaeJzTpvu4BGdTjMpGPIcH9wSZgHA0-wKpS2_8wsGqsHKutxluxwMdFXuqOZed_pvvtnJeKltbV5-CpQqJ3kWR-PeBM3XQaQP89uj9p5xQmNqOSdMw2R1afjHl9Thc2s3IM-_0uwCrwor6s5WyHTofIjG_wIKb7WQXg7l2DfZNYfcsKvMQYYSWdemaTFuKCz3IfwZUD1mJkOrAFZa_6klGOPu8-243x7tmixIg6IqrmOiynF4',
  },
]

export const INITIAL_CARDS = [
  { id: 1, card_number: 'XXXX XXXX XXXX 5678', balans: '125.50', label: 'BistroPay Virtual', isPrimary: true },
  { id: 2, card_number: 'XXXX XXXX XXXX 9012', balans: '48.20', label: 'Dining Rewards', isPrimary: false },
  { id: 3, card_number: 'XXXX XXXX XXXX 3419', balans: '210.00', label: 'Team Lunch Card', isPrimary: false },
]

export const INITIAL_ORDERS = [
  {
    id: 1042,
    user: 'alex.rivera',
    status: 'new',
    is_paid: false,
    total_price: 40.5,
    time: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    items: [
      { id: 1, dish: INITIAL_DISHES[0], quantity: 2, price: 16.5 },
      { id: 2, dish: INITIAL_DISHES[4], quantity: 1, price: 7.5 },
    ],
  },
  {
    id: 1041,
    user: 'alex.rivera',
    status: 'preparing',
    is_paid: true,
    total_price: 37.5,
    time: new Date(Date.now() - 75 * 60 * 1000).toISOString(),
    items: [
      { id: 3, dish: INITIAL_DISHES[1], quantity: 1, price: 18.0 },
      { id: 4, dish: INITIAL_DISHES[2], quantity: 1, price: 19.5 },
    ],
  },
  {
    id: 1040,
    user: 'maya.lin',
    status: 'ready',
    is_paid: true,
    total_price: 25.0,
    time: new Date(Date.now() - 18 * 60 * 60 * 1000).toISOString(),
    items: [
      { id: 5, dish: INITIAL_DISHES[3], quantity: 1, price: 14.0 },
      { id: 6, dish: INITIAL_DISHES[5], quantity: 1, price: 11.0 },
    ],
  },
  {
    id: 1039,
    user: 'alex.rivera',
    status: 'arriving',
    is_paid: true,
    total_price: 16.5,
    time: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    items: [{ id: 7, dish: INITIAL_DISHES[0], quantity: 1, price: 16.5 }],
  },
  {
    id: 1038,
    user: 'alex.rivera',
    status: 'canceled',
    is_paid: false,
    total_price: 18.0,
    time: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    items: [{ id: 8, dish: INITIAL_DISHES[1], quantity: 1, price: 18.0 }],
  },
]
