const former = {
  sok: "M10.500 3.500a7 7 0 1 1 0 14 7 7 0 0 1 0-14ZM15.600 15.600 21 21",
  hjarta: "M12 20.300C5 15.500 3 12 3 8.700 3 6 5 4 7.500 4 9.400 4 11.100 5.100 12 6.800 12.900 5.100 14.600 4 16.500 4 19 4 21 6 21 8.700 21 12 19 15.500 12 20.300Z",
  varukorg: "M2.500 4H5.500L8 15.500H18.500L21 7.500H6.300M9 20a1 1 0 1 1 0-.010M17.500 20a1 1 0 1 1 0-.010",
  hem: "M3.500 11 12 3.500 20.500 11M6 9V20.500H18V9",
  marken: "M4 6H20M4 12H20M4 18H13",
  kryss: "M5 5 19 19M19 5 5 19",
  pil: "M4 12H20M14 6 20 12 14 18",
  filter: "M3 7H21M6 12H18M10 17H14",
};
export type IkonNamn = keyof typeof former;

export default function Ikon({ namn }: { namn: IkonNamn }) {
  return (
    <svg className={`ikon ikon-${namn}`} viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.600">
      <path d={former[namn]} />
    </svg>
  );
}
