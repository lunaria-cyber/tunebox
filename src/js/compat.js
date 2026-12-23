!(function () {
  var t = String.prototype,
    e = Array.prototype;
  (t.isWellFormed ||
    (t.isWellFormed = function () {
      return !/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(^|[^\uD800-\uDBFF])[\uDC00-\uDFFF]/.test(this);
    }),
    t.toWellFormed ||
      (t.toWellFormed = function () {
        return String(this).replace(
          /[\uD800-\uDBFF](?![\uDC00-\uDFFF])|([^\uD800-\uDBFF]|^)[\uDC00-\uDFFF]/g,
          function (t, e) {
            return (e || "") + "�";
          },
        );
      }),
    e.toSorted ||
      (e.toSorted = function (t) {
        return this.slice().sort(t);
      }),
    e.toReversed ||
      (e.toReversed = function () {
        return this.slice().reverse();
      }),
    e.findLast ||
      (e.findLast = function (t, e) {
        for (var r = this.length - 1; r >= 0; r--) if (t.call(e, this[r], r, this)) return this[r];
      }),
    e.findLastIndex ||
      (e.findLastIndex = function (t, e) {
        for (var r = this.length - 1; r >= 0; r--) if (t.call(e, this[r], r, this)) return r;
        return -1;
      }),
    Object.hasOwn ||
      (Object.hasOwn = function (t, e) {
        return Object.prototype.hasOwnProperty.call(t, e);
      }));
})();
