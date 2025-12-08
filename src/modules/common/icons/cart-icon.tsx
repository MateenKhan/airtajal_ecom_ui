import React from "react"

import { IconProps } from "types/icon"

interface CartIconProps extends IconProps {
  count?: number
}

const CartIcon: React.FC<CartIconProps> = ({
  size = "24",
  color = "currentColor",
  count = 0,
  ...attributes
}) => {
  return (
    <div className="relative inline-block">
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill={color}
        xmlns="http://www.w3.org/2000/svg"
        {...attributes}
      >
        {/* Shopping cart body */}
        <path
          d="M7 18C5.9 18 5 18.9 5 20S5.9 22 7 22 9 21.1 9 20 8.1 18 7 18ZM1 2V4H3L6.6 11.59L5.24 14.04C5.09 14.32 5 14.65 5 15C5 16.1 5.9 17 7 17H19V15H7.42C7.28 15 7.17 14.89 7.17 14.75L7.2 14.63L8.1 13H15.55C16.3 13 16.96 12.58 17.3 11.97L20.88 5H5.21L4.27 3H1ZM17 18C15.9 18 15 18.9 15 20S15.9 22 17 22 19 21.1 19 20 18.1 18 17 18Z"
          fill={color}
        />
      </svg>
      
      {/* Count badge */}
      {count > 0 && (
        <div className="absolute -top-2 -right-2 bg-orange-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center min-w-[20px] px-1">
          <span className="text-[10px] leading-none">
            {count > 99 ? '99+' : count}
          </span>
        </div>
      )}
    </div>
  )
}

export default CartIcon