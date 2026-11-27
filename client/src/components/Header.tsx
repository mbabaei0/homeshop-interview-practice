interface HeaderProps {
  cartCount: number;
}

export function Header({ cartCount }: HeaderProps) {
  return (
    <header className="header">
      <div className="header__brand">
        <span className="header__logo" aria-hidden="true">⌂</span>
        <span>HomeShop</span>
      </div>
      <a className="header__cart" href="#cart" aria-label={`Cart, ${cartCount} items`}>
        🛒 <span className="badge">{cartCount}</span>
      </a>
    </header>
  );
}
