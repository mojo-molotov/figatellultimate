# The validators of `pnpm test:conformance`: the W3C's feed validator, the official sitemap schema, a sitemap crawler
# and SchemaStore's JSON Feed schema.
FROM python:3.14-slim@sha256:03d49e06b761277805c529646a538515c22d7b1e2240fc62b704b0e027a2ae2e
# The W3C publishes no release of its validator: a commit, which names its content.
ADD https://github.com/w3c/feedvalidator.git#e2700985840aedba33744317f0045dfecb7fd709 /feedvalidator
RUN pip install --no-cache-dir --root-user-action=ignore lxml==6.2.1 html5lib==1.1 rdflib==7.6.0 ultimate-sitemap-parser==1.8.2 jsonschema==4.26.0 rfc3339-validator==0.1.4 rfc3986-validator==0.1.1
COPY schemas /schemas
# The 1.1 schema refers to the 1.0 one: both, of the same commit.
ADD --checksum=sha256:f12b76fa1dbf99300bfc361316aef303bf4933a34193e4a2e7ce5d06ed70e283 https://raw.githubusercontent.com/SchemaStore/schemastore/ee05618f79532591d4e34d159c3eee1e2a09b9cc/src/schemas/json/feed.json /schemas/
ADD --checksum=sha256:aed18947f4a6f73d22a9fea8a30575c8e810a1fdf97f234e1d9d72171fafc098 https://raw.githubusercontent.com/SchemaStore/schemastore/ee05618f79532591d4e34d159c3eee1e2a09b9cc/src/schemas/json/feed-1.json /schemas/
COPY json-feed.py /json-feed.py
COPY sitemap.py /sitemap.py
WORKDIR /feedvalidator/src
