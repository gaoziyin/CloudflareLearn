terraform {
  required_providers {
    cloudflare = {
      source = "cloudflare/cloudflare"
      version = "~> 4.0"
    }
  }
}

variable "zone_id" {
  default = "your-zone-id"
}

variable "account_id" {
  default = "your-account-id"
}

# 1. 定义一个 Access Application (Wiki)
resource "cloudflare_access_application" "wiki" {
  account_id = var.account_id
  name       = "Acme Wiki"
  domain     = "wiki.acme.corp"
  type       = "self_hosted"
}

# 2. 定义访问策略 (Allow GitHub Org)
resource "cloudflare_access_policy" "wiki_policy" {
  application_id = cloudflare_access_application.wiki.id
  account_id     = var.account_id
  name           = "Allow Employees"
  decision       = "allow"

  include {
    github {
      name                 = "Acme-Corp-Org"
      identity_provider_id = "your-github-idp-id"
    }
  }
}

# 3. 定义敏感应用 (Finance)
resource "cloudflare_access_application" "finance" {
  account_id = var.account_id
  name       = "Acme Finance"
  domain     = "finance.acme.corp"
  type       = "self_hosted"
}

# 4. 定义更严格的策略 (Finance Group + Country US + WARP Enabled)
resource "cloudflare_access_policy" "finance_policy" {
  application_id = cloudflare_access_application.finance.id
  account_id     = var.account_id
  name           = "Finance Team Only"
  decision       = "allow"

  include {
    group {
      id = "finance-group-id"
    }
  }

  require {
    geo = ["US"]
    # 假设你已经定义了一个 Device Posture Check
    # device_posture = ["warp-enabled-id"]
  }
}

# 5. Gateway DNS 策略 (拦截赌博)
resource "cloudflare_teams_rule" "block_gambling" {
  account_id  = var.account_id
  name        = "Block Gambling"
  description = "Block access to gambling sites"
  precedence  = 1
  action      = "block"
  filters     = ["dns"]
  traffic     = "any(dns.content_category[*] in {18})" # 18 is Gambling
  enabled     = true
}
