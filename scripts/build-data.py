# Builds data/projects.json from the compact table below. Values are APPROXIMATE snapshots (not live GitHub data).
import json

# Format: Name|Maturity|Category|Stars|Contributors|Releases|Repo|Website|Language|License|Founded|Highlights(;)|Description
R = """Kubernetes|Graduated|Orchestration|115000|3900|400|kubernetes/kubernetes|https://kubernetes.io|Go|Apache-2.0|2014|Auto-scaling;Self-healing;Declarative API|Container orchestration for automating deployment and scaling.
Prometheus|Graduated|Observability|57000|1700|280|prometheus/prometheus|https://prometheus.io|Go|Apache-2.0|2012|PromQL;Time-series DB;Pull metrics|Metrics monitoring and alerting toolkit.
etcd|Graduated|Key-Value Store|48000|900|190|etcd-io/etcd|https://etcd.io|Go|Apache-2.0|2013|Raft consensus;Cluster state;Watch API|Distributed reliable key-value store.
Istio|Graduated|Service Mesh|36000|1000|300|istio/istio|https://istio.io|Go|Apache-2.0|2017|mTLS;Traffic splitting;Telemetry|Service mesh for traffic, security and observability.
Helm|Graduated|App Definition|27000|1000|170|helm/helm|https://helm.sh|Go|Apache-2.0|2015|Charts;Templating;Release rollback|The package manager for Kubernetes.
Envoy|Graduated|Service Proxy|25000|1100|250|envoyproxy/envoy|https://www.envoyproxy.io|C++|Apache-2.0|2016|L4/L7 proxy;gRPC;Dynamic xDS|Cloud-native high-performance edge and service proxy.
Harbor|Graduated|Registry|24000|400|120|goharbor/harbor|https://goharbor.io|Go|Apache-2.0|2014|OCI registry;Vulnerability scan;RBAC|Trusted cloud-native container registry.
Jaeger|Graduated|Observability|21000|400|130|jaegertracing/jaeger|https://www.jaegertracing.io|Go|Apache-2.0|2015|Distributed tracing;OpenTelemetry;Root-cause|Distributed tracing platform.
Cilium|Graduated|Networking|20000|900|150|cilium/cilium|https://cilium.io|Go|Apache-2.0|2015|eBPF CNI;Network policy;Hubble UI|eBPF-based networking, security and observability.
Vitess|Graduated|Database|19000|500|200|vitessio/vitess|https://vitess.io|Go|Apache-2.0|2010|MySQL sharding;Connection pool;Cloud-native|Horizontal scaling system for MySQL.
Argo|Graduated|Continuous Delivery|18000|1300|220|argoproj/argo-cd|https://argoproj.github.io|Go|Apache-2.0|2018|GitOps;Declarative sync;Multi-cluster|Declarative GitOps continuous delivery.
containerd|Graduated|Runtime|17000|800|190|containerd/containerd|https://containerd.io|Go|Apache-2.0|2015|CRI runtime;OCI images;Lightweight|Industry-standard container runtime.
TiKV|Graduated|Database|15000|400|120|tikv/tikv|https://tikv.org|Rust|Apache-2.0|2016|ACID transactions;Raft KV;Horizontal scale|Distributed transactional key-value database.
Fluentd|Graduated|Observability|13000|280|120|fluent/fluentd|https://www.fluentd.org|Ruby|Apache-2.0|2011|Log routing;500+ plugins;JSON pipeline|Unified logging layer.
CoreDNS|Graduated|Networking|12500|350|130|coredns/coredns|https://coredns.io|Go|Apache-2.0|2016|Cluster DNS;Plugin chain;Service discovery|Flexible DNS server and Kubernetes service discovery.
Rook|Graduated|Storage|12000|500|110|rook/rook|https://rook.io|Go|Apache-2.0|2016|Ceph operator;CSI storage;Self-managing|Storage orchestration for Kubernetes.
cert-manager|Graduated|Security|12000|400|120|cert-manager/cert-manager|https://cert-manager.io|Go|Apache-2.0|2017|ACME / Let's Encrypt;Auto-renewal;TLS CRDs|Automated X.509 certificate management.
Linkerd|Graduated|Service Mesh|11000|350|300|linkerd/linkerd2|https://linkerd.io|Rust|Apache-2.0|2016|Rust micro-proxy;Zero-config mTLS;Low latency|Ultralight security-first service mesh.
Open Policy Agent|Graduated|Security|10500|400|140|open-policy-agent/opa|https://www.openpolicyagent.org|Go|Apache-2.0|2016|Rego language;Admission control;Policy-as-code|Policy-as-code engine.
Crossplane|Graduated|Orchestration|10000|250|130|crossplane/crossplane|https://www.crossplane.io|Go|Apache-2.0|2018|Composite CRDs;Multi-cloud;Control plane|Control-plane framework for cloud infrastructure.
KEDA|Graduated|Autoscaling|9000|300|70|kedacore/keda|https://keda.sh|Go|Apache-2.0|2019|Event-driven;Scale-to-zero;60+ scalers|Event-driven autoscaling for Kubernetes.
Falco|Graduated|Security|7500|250|60|falcosecurity/falco|https://falco.org|C++|Apache-2.0|2016|Syscall rules;Runtime security;eBPF probe|Cloud-native runtime threat detection.
Flux|Graduated|Continuous Delivery|7000|300|260|fluxcd/flux2|https://fluxcd.io|Go|Apache-2.0|2016|GitOps toolkit;Kustomize;Helm controller|GitOps toolkit for Kubernetes.
Backstage|Incubating|Platform Engineering|30000|1500|250|backstage/backstage|https://backstage.io|TypeScript|Apache-2.0|2020|Developer portal;Software catalog;TechDocs|Framework for building developer portals.
Keycloak|Incubating|Security|25000|1300|200|keycloak/keycloak|https://www.keycloak.org|Java|Apache-2.0|2014|OIDC / SAML;SSO;Identity federation|Identity and access management.
Dapr|Incubating|Runtime|24000|700|120|dapr/dapr|https://dapr.io|Go|Apache-2.0|2019|Sidecar APIs;Pub/Sub;State management|Portable runtime for distributed applications.
Kubeflow|Incubating|Machine Learning|14000|900|60|kubeflow/kubeflow|https://www.kubeflow.org|Python|Apache-2.0|2017|ML pipelines;Training operators;Notebooks|Machine learning toolkit for Kubernetes.
Thanos|Incubating|Observability|13000|700|110|thanos-io/thanos|https://thanos.io|Go|Apache-2.0|2017|Global query;Object storage;Downsampling|Highly available Prometheus with long-term storage.
KubeEdge|Incubating|Edge|7000|400|80|kubeedge/kubeedge|https://kubeedge.io|Go|Apache-2.0|2018|Edge-cloud sync;Offline autonomy;IoT|Edge computing platform built on Kubernetes.
Kyverno|Incubating|Security|6000|300|140|kyverno/kyverno|https://kyverno.io|Go|Apache-2.0|2019|YAML policies;Validate & mutate;Image verify|Kubernetes-native policy management.
Longhorn|Incubating|Storage|6000|200|100|longhorn/longhorn|https://longhorn.io|Go|Apache-2.0|2017|Block storage;Snapshots;Cross-AZ replica|Distributed block storage for Kubernetes.
Knative|Incubating|Serverless|5500|300|90|knative/serving|https://knative.dev|Go|Apache-2.0|2018|Scale-to-zero;Revision routing;Eventing|Serverless workloads on Kubernetes.
Karmada|Incubating|Orchestration|4500|300|60|karmada-io/karmada|https://karmada.io|Go|Apache-2.0|2020|Multi-cluster;Cross-cloud;Failover|Multi-cluster Kubernetes management.
Kubescape|Sandbox|Security|10000|200|200|kubescape/kubescape|https://kubescape.io|Go|Apache-2.0|2021|NSA/CISA scan;RBAC visualizer;CVE check|Kubernetes security posture scanning.
OpenCost|Sandbox|Observability|5500|150|50|opencost/opencost|https://www.opencost.io|Go|Apache-2.0|2022|FinOps;Pod cost allocation;Prometheus|Cloud cost monitoring for Kubernetes.
Headlamp|Sandbox|Dashboard|3500|150|100|headlamp-k8s/headlamp|https://headlamp.dev|TypeScript|Apache-2.0|2020|Extensible UI;RBAC-aware;Plugins|Extensible Kubernetes web UI.
Inspektor Gadget|Sandbox|Observability|2500|150|80|inspektor-gadget/inspektor-gadget|https://inspektor-gadget.io|Go|Apache-2.0|2019|eBPF gadgets;Pod tracing;kubectl plugin|eBPF tools for debugging Kubernetes.
Submariner|Sandbox|Networking|2500|100|50|submariner-io/submariner|https://submariner.io|Go|Apache-2.0|2019|Cross-cluster L3;Service discovery;Gateways|Cross-cluster Kubernetes networking.
Kepler|Sandbox|Observability|1000|100|40|sustainable-computing-io/kepler|https://sustainable-computing.io|Go|Apache-2.0|2022|Power metrics;eBPF RAPL;GreenOps|Energy consumption metrics for workloads."""

P = []
for l in R.split("\n"):
    n, m, c, s, u, r, repo, w, lang, lic, founded, hl, d = l.split("|")
    P.append(
        dict(
            name=n,
            maturity=m,
            category=c,
            stars=int(s),
            contributors=int(u),
            releases=int(r),
            repo="https://github.com/" + repo,
            website=w,
            language=lang,
            license=lic,
            founded=int(founded),
            highlights=hl.split(";"),
            description=d,
        )
    )

json.dump(
    dict(
        meta=dict(
            version="1.1",
            updated="2026-11-14",
            source="Hand-curated approximate snapshot; NOT live GitHub data",
            verified=False,
        ),
        projects=P,
    ),
    open("data/projects.json", "w"),
    indent=1,
)
print(len(P), "projects")
