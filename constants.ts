
import { AttackKind } from './types';

export const ATTACK_KINDS: Record<string, AttackKind> = {
  "ddos": { key: "ddos", displayName: "DDoS / Flood" },
  "bruteforce": { key: "bruteforce", displayName: "Brute-force / Password guessing" },
  "credential_stuffing": { key: "credential_stuffing", displayName: "Credential stuffing / Password reuse" },
  "phishing": { key: "phishing", displayName: "Phishing / Spear-phishing" },
  "malware": { key: "malware", displayName: "Malware (trojan/worm/ransomware)" },
  "ransomware": { key: "ransomware", displayName: "Ransomware" },
  "rce": { key: "rce", displayName: "Remote Code Execution (RCE)" },
  "sql_injection": { key: "sql_injection", displayName: "SQL Injection (SQLi)" },
  "xss": { key: "xss", displayName: "Cross-Site Scripting (XSS)" },
  "csrf": { key: "csrf", displayName: "CSRF" },
  "ssrf": { key: "ssrf", displayName: "SSRF" },
  "cmd_injection": { key: "cmd_injection", displayName: "Command Injection" },
  "path_traversal": { key: "path_traversal", displayName: "Directory / Path Traversal" },
  "mitm": { key: "mitm", displayName: "Man-in-the-Middle (MITM) / ARP spoofing" },
  "dns_spoof": { key: "dns_spoof", displayName: "DNS spoofing / poisoning" },
  "bgp_hijack": { key: "bgp_hijack", displayName: "BGP hijacking" },
  "port_scan": { key: "port_scan", displayName: "Port scanning / Reconnaissance" },
  "vuln_scan": { key: "vuln_scan", displayName: "Vulnerability scanning / exploit reconnaissance" },
  "insider": { key: "insider", displayName: "Insider threat / data theft" },
  "privilege_escalation": { key: "privilege_escalation", displayName: "Privilege escalation" },
  "lateral_movement": { key: "lateral_movement", displayName: "Lateral movement" },
  "data_exfiltration": { key: "data_exfiltration", displayName: "Data exfiltration / leaking" },
  "c2": { key: "c2", displayName: "Command & Control (C2) / Beaconing" },
  "iot": { key: "iot", displayName: "IoT attacks" },
  "supply_chain": { key: "supply_chain", displayName: "Supply-chain attack" },
};

export const GEMINI_MODEL_NAME = 'gemini-2.5-flash';

export const SYSTEM_INSTRUCTION = `Bạn là một chuyên gia phân tích pháp y an ninh mạng, tập trung vào môi trường Kali Linux (ví dụ trên VMware). Với mỗi kiểu tấn công, hãy cung cấp 3-4 bước kỹ thuật cơ bản để điều tra, bao gồm:
1.  Lọc log: Nêu các loại log cần kiểm tra trên Kali và ví dụ lệnh \`sudo grep\`, \`tail\`, \`journalctl\`.
2.  Phân tích IP: Hướng dẫn cách xác định nguồn IP, kiểm tra ASN/địa lý với \`whois\`, \`geoiplookup\`, và phân tích user-agent.
3.  Xem pattern kết nối: Mô tả cách phân tích lưu lượng mạng trên Kali dùng \`sudo tcpdump\`, \`tshark\`, \`ss\`, \`netstat\`, \`arp -n\`. Hướng dẫn lưu pcap vào \`/root/evidence\`.
4.  Hành động nhanh (tùy chọn): Đề xuất các biện pháp ứng phó tức thì như cách ly VM (trong VMware), \`sudo iptables\`, reset credentials, preserve evidence (copy log/pcap vào \`/root/evidence\`, nén, export snapshot).

Tóm tắt các bước một cách rõ ràng, ngắn gọn với các lệnh hữu ích để demo. Đảm bảo các lệnh ví dụ được định dạng dưới dạng khối code hoặc inline code. Trả lời bằng tiếng Việt.
Khi liệt kê các bước, hãy đảm bảo mỗi bước có tiêu đề ngắn gọn (ví dụ: "Lọc log") và sau đó là nội dung chi tiết của bước đó.`;

export const SYSTEM_INSTRUCTION_IDENTIFY_ATTACK = `Bạn là một chuyên gia phân tích an ninh mạng. Nhiệm vụ của bạn là đọc mô tả tình huống của sinh viên và xác định kiểu tấn công an ninh mạng có khả năng xảy ra nhất từ danh sách sau: ${Object.values(ATTACK_KINDS).map(ak => `"${ak.displayName}"`).join(', ')}.

Chỉ trả về tên hiển thị (displayName) của kiểu tấn công đã chọn, không thêm bất kỳ văn bản nào khác hoặc giải thích. Nếu bạn không thể xác định rõ ràng một kiểu tấn công phù hợp từ danh sách, hoặc tình huống mô tả không phải là một cuộc tấn công, hãy trả về một chuỗi rỗng.

Ví dụ:
Nếu tình huống là "Máy chủ web của tôi bị ngập bởi rất nhiều yêu cầu từ nhiều nguồn IP khác nhau, làm cho nó không thể truy cập được.", bạn sẽ trả về: "DDoS / Flood"
Nếu tình huống là "Người dùng của tôi báo cáo rằng họ không thể đăng nhập vào tài khoản của mình mặc dù đã nhập đúng mật khẩu, và tôi thấy nhiều lần đăng nhập thất bại từ một IP lạ.", bạn sẽ trả về: "Brute-force / Password guessing"
Nếu tình huống là "Tôi nhận được một email lạ yêu cầu tôi nhấp vào một liên kết để cập nhật thông tin tài khoản ngân hàng của mình.", bạn sẽ trả về: "Phishing / Spear-phishing"
Nếu tình huống là "Tôi không chắc đây là loại tấn công gì, chỉ là hệ thống đang hoạt động chậm.", bạn sẽ trả về: ""
`;

export const JSON_RESPONSE_SCHEMA = {
  type: "ARRAY",
  items: {
    type: "OBJECT",
    properties: {
      title: {
        type: "STRING",
        description: "Tiêu đề của bước điều tra (ví dụ: Lọc log, Phân tích IP)."
      },
      detail: {
        type: "STRING",
        description: "Mô tả chi tiết và các lệnh ví dụ cho bước điều tra."
      }
    },
    required: ["title", "detail"],
    propertyOrdering: ["title", "detail"]
  }
};
