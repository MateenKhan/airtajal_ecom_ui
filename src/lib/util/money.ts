import { isEmpty } from "./isEmpty"
import { noDivisionCurrencies } from "../constants"

type ConvertToLocaleParams = {
  amount: number
  currency_code: string
  minimumFractionDigits?: number
  maximumFractionDigits?: number
  locale?: string
}

export const convertToLocale = ({
  amount,
  currency_code,
  minimumFractionDigits,
  maximumFractionDigits,
  locale = "en-US",
}: ConvertToLocaleParams) => {
  // Use appropriate locale for currency formatting
  const getLocaleForCurrency = (currencyCode: string, defaultLocale: string) => {
    const currencyLocaleMap: Record<string, string> = {
      'inr': 'en-IN',  // Indian Rupee - Indian English locale
      'eur': 'en-EU',  // Euro - European locale
      'gbp': 'en-GB',  // British Pound - UK locale
      'jpy': 'ja-JP',  // Japanese Yen - Japanese locale
      'cny': 'zh-CN',  // Chinese Yuan - Chinese locale
      'krw': 'ko-KR',  // Korean Won - Korean locale
    }
    
    return currencyLocaleMap[currencyCode.toLowerCase()] || defaultLocale
  }

  const formatLocale = getLocaleForCurrency(currency_code, locale)
  
  // Check if currency needs division by 100
  const shouldDivide = !noDivisionCurrencies.includes(currency_code.toLowerCase())
  const displayAmount = shouldDivide ? amount / 100 : amount

  return currency_code && !isEmpty(currency_code)
    ? new Intl.NumberFormat(formatLocale, {
        style: "currency",
        currency: currency_code,
        minimumFractionDigits,
        maximumFractionDigits,
      }).format(displayAmount)
    : amount.toString()
}
