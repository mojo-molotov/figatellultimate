# The feed reader of `pnpm test:conformance`, alone in its file so that Dependabot proposes its new versions.
FROM freshrss/freshrss:1.31.1@sha256:53369190b19f3df7a1eff4fbc950b32fb4adf38562869161ce4d6311c9d00c43
# Its cache lasts a second instead of 800: the tests refresh a feed right after changing it.
RUN sed -i -E "s/('cache_duration(_min)?' => )[0-9]+/\\11/" /var/www/FreshRSS/config.default.php && grep -q "'cache_duration' => 1," /var/www/FreshRSS/config.default.php
