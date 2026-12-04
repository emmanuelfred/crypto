import { Icon } from "@iconify/react";

const tree = [
  { name: "public", note: "(Images and static files)", folder: true },
  { name: "markdown", note: "(Blog posts)", folder: true },
  {
    name: "src",
    folder: true,
    children: [
      {
        name: "components",
        note: "(All the components of this template)",
        folder: true,
      },
      { name: "data", note: "(Content shown on the pages)", folder: true },
      { name: "hooks", folder: true },
      {
        name: "pages",
        note: "(Contains all the pages)",
        folder: true,
        children: [
          { name: "Home.jsx" },
          { name: "SignInPage.jsx" },
          { name: "SignUpPage.jsx" },
          { name: "DocumentationPage.jsx" },
          { name: "NotFoundPage.jsx" },
        ],
      },
      { name: "services", note: "(Connect your backend here)", folder: true },
      { name: "three", note: "(3D scenes on the home page)", folder: true },
      { name: "utils", folder: true },
      { name: "App.jsx", note: "(Routes and layout)" },
      { name: "main.jsx" },
      { name: "index.css" },
    ],
  },
  { name: "index.html" },
  { name: "package.json" },
  { name: "postcss.config.js" },
  { name: "tailwind.config.js" },
  { name: "vite.config.js" },
];

const Tree = ({ items }) => (
  <ul className="ps-3 md:ps-8 border-s border-dark_border border-opacity-60">
    {items.map((item) => (
      <li key={item.name} className="py-2">
        <div className="flex items-center flex-wrap gap-3">
          <span className="font-medium text-muted">
            {item.folder && (
              <Icon
                icon="tabler:folder"
                className="text-primary text-base inline-block me-2"
              />
            )}
            {item.name}
          </span>
          {item.note && (
            <span className="text-muted text-opacity-60">{item.note}</span>
          )}
        </div>
        {item.children && <Tree items={item.children} />}
      </li>
    ))}
  </ul>
);

export const PackageStructure = () => (
  <div id="structure" className="md:scroll-m-[130px] scroll-m-28">
    <h3 className="text-2xl font-semibold mt-8 text-white">
      Package Structure
    </h3>
    <div className="rounded-md p-6 pt-3 border border-dark_border border-opacity-60 mt-6">
      <h5 className="text-base font-medium text-muted mt-3 mb-1">
        Crypgo Tailwind React Template
      </h5>
      <Tree items={tree} />
    </div>
  </div>
);
