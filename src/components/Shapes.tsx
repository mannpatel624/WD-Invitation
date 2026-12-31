/** Window shapes borrowed from Rajput architecture, shared by every section. */
export function Shapes() {
  return (
    <svg width="0" height="0" aria-hidden className="absolute">
      <defs>
        <clipPath id="cusped" clipPathUnits="objectBoundingBox">
          <path d="M0 1V.4C0 .33 .05 .29 .1 .285C.09 .21 .15 .16 .22 .165C.23 .1 .31 .06 .39 .08C.43 .06 .47 .03 .5 0C.53 .03 .57 .06 .61 .08C.69 .06 .77 .1 .78 .165C.85 .16 .91 .21 .9 .285C.95 .29 1 .33 1 .4V1Z" />
        </clipPath>
        <clipPath id="ogee" clipPathUnits="objectBoundingBox">
          <path d="M0 1V.36C0 .2 .2 .16 .34 .11C.43 .078 .47 .045 .5 0C.53 .045 .57 .078 .66 .11C.8 .16 1 .2 1 .36V1Z" />
        </clipPath>
        <clipPath id="flame" clipPathUnits="objectBoundingBox">
          <path d="M.5 0C.56 .16 1 .34 1 .64C1 .86 .78 1 .5 1C.22 1 0 .86 0 .64C0 .34 .44 .16 .5 0Z" />
        </clipPath>
      </defs>
    </svg>
  )
}
