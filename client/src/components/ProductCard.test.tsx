import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Product } from "../types";
import { ProductCard } from "./ProductCard";

const sofa: Product = {
  id: 1,
  name: "SOLVIK 3-seat sofa",
  description: "Deep seat sofa.",
  category: "sofas",
  price: 7995,
  stock: 12,
};

describe("<ProductCard />", () => {
  it("shows the name and formatted price", () => {
    render(<ProductCard product={sofa} onAddToCart={() => {}} />);

    expect(screen.getByRole("heading", { name: "SOLVIK 3-seat sofa" })).toBeInTheDocument();
    // sv-SE uses a non-breaking space as the thousands separator.
    expect(screen.getByText(/7\s995\skr/)).toBeInTheDocument();
  });

  it("calls onAddToCart with the product id", async () => {
    const onAddToCart = vi.fn();
    render(<ProductCard product={sofa} onAddToCart={onAddToCart} />);

    await userEvent.click(screen.getByRole("button", { name: "Add to cart" }));

    expect(onAddToCart).toHaveBeenCalledWith(1);
  });

  it("disables the button when out of stock", () => {
    render(<ProductCard product={{ ...sofa, stock: 0 }} onAddToCart={() => {}} />);

    expect(screen.getByText("Out of stock")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Add to cart" })).toBeDisabled();
  });
});
