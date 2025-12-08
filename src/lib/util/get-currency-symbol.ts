export const getCurrencySymbol = (currencyCode: string) => {
  const currencySymbols: Record<string, string> = {
    usd: "$",
    eur: "€",
    gbp: "£",
    inr: "₹",
    jpy: "¥",
    cad: "C$",
    aud: "A$",
    chf: "CHF",
    cny: "¥",
    sek: "kr",
    nok: "kr",
    dkk: "kr",
    pln: "zł",
    czk: "Kč",
    huf: "Ft",
    rub: "₽",
    brl: "R$",
    mxn: "$",
    krw: "₩",
    sgd: "S$",
    hkd: "HK$",
    nzd: "NZ$",
    zar: "R",
    try: "₺",
    ils: "₪",
    aed: "د.إ",
    thb: "฿",
  }

  return currencySymbols[currencyCode.toLowerCase()] || currencyCode.toUpperCase()
}

export const formatCurrencyValue = (amount: number, currencyCode: string) => {
  const symbol = getCurrencySymbol(currencyCode)
  
  // For INR, don't divide by 100 - treat as whole numbers
  if (currencyCode.toLowerCase() === 'inr') {
    const formatter = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
    })
    return formatter.format(amount) // Don't divide by 100
  }
  
  // For other currencies, use standard formatting with division by 100
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currencyCode.toUpperCase(),
    minimumFractionDigits: 2,
  })
  
  return formatter.format(amount / 100)
}