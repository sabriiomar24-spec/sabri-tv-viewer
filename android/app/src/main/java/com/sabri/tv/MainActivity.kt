
package com.sabri.tv

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Toast

class MainActivity : Activity() {

    private lateinit var webView: WebView

    private val websiteUrl = "https://sabri-tv-viewer.vercel.app/"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        webView = WebView(this)
        setContentView(webView)

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            loadsImagesAutomatically = true
            useWideViewPort = true
            loadWithOverviewMode = true
            setSupportMultipleWindows(false)
        }

        webView.webChromeClient = WebChromeClient()

        webView.webViewClient = object : WebViewClient() {

            override fun shouldOverrideUrlLoading(
                view: WebView,
                request: WebResourceRequest
            ): Boolean {
                return handleUrl(request.url.toString())
            }

            @Deprecated("Deprecated in Java")
            override fun shouldOverrideUrlLoading(
                view: WebView,
                url: String
            ): Boolean {
                return handleUrl(url)
            }

            override fun onReceivedError(
                view: WebView,
                request: WebResourceRequest,
                error: android.webkit.WebResourceError
            ) {
                if (request.isForMainFrame) {
                    showOfflinePage()
                }
            }
        }

        webView.loadUrl(websiteUrl)
    }

    private fun handleUrl(url: String): Boolean {

        if (url.startsWith("sabri-player://")) {
            try {
                val intent = Intent(Intent.ACTION_VIEW, Uri.parse(url))
                startActivity(intent)
            } catch (e: Exception) {
                Toast.makeText(
                    this,
                    "يرجى تثبيت تطبيق SABRI Player أولاً",
                    Toast.LENGTH_LONG
                ).show()
            }

            return true
        }

        if (url.startsWith("http://") || url.startsWith("https://")) {
            return false
        }

        return true
    }

    private fun showOfflinePage() {
        val offlineHtml = """
            <!DOCTYPE html>
            <html lang="ar" dir="rtl">
            <head>
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1">
                <style>
                    body {
                        margin: 0;
                        background: #080d18;
                        color: white;
                        font-family: Arial, sans-serif;
                        min-height: 100vh;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        text-align: center;
                    }
                    .box {
                        padding: 30px;
                    }
                    h2 {
                        color: #22c5d8;
                    }
                    button {
                        background: #087fba;
                        color: white;
                        border: 0;
                        padding: 13px 30px;
                        border-radius: 10px;
                        font-size: 16px;
                    }
                </style>
            </head>
            <body>
                <div class="box">
                    <h2>SABRI TV</h2>
                    <p>شكراً على محاولتك الوصول إلى SABRI TV.</p>
                    <p>يبدو أنك غير متصل بالإنترنت حالياً.</p>
                    <p>يرجى التحقق من اتصالك والمحاولة مرة أخرى.</p>
                    <button onclick="location.reload()">إعادة المحاولة</button>
                </div>
            </body>
            </html>
        """.trimIndent()

        webView.loadDataWithBaseURL(
            websiteUrl,
            offlineHtml,
            "text/html",
            "UTF-8",
            null
        )
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        if (::webView.isInitialized && webView.canGoBack()) {
            webView.goBack()
        } else {
            super.onBackPressed()
        }
    }

    override fun onDestroy() {
        if (::webView.isInitialized) {
            webView.destroy()
        }
        super.onDestroy()
    }
}
